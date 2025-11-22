from __future__ import annotations

import os
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple

import numpy as np
import pandas as pd
import requests
from tensorflow.keras.metrics import MeanSquaredError
from tensorflow.keras.models import Model, load_model

__all__ = ["calculate_saju_report", "SajuCalculationError", "preload_saju_resources"]

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
CALENDAR_FILE = DATA_DIR / "cal.csv"
SKY_MODEL_FILE = DATA_DIR / "sky3000.h5"
EARTH_MODEL_FILE = DATA_DIR / "earth3000.h5"

DEFAULT_OPEN_API_KEY = "b40f993b879a1c8ffb249b05a49d6cc0f455d50ae760beb09829a15c5f8c5989"

SKY_MAP: Dict[str, int] = {
    "갑": 1,
    "을": 2,
    "병": 3,
    "정": 4,
    "무": 5,
    "기": 6,
    "경": 7,
    "신": 8,
    "임": 9,
    "계": 10,
}

EARTH_MAP: Dict[str, int] = {
    "자": 1,
    "축": 2,
    "인": 3,
    "묘": 4,
    "진": 5,
    "사": 6,
    "오": 7,
    "미": 8,
    "신": 9,
    "유": 10,
    "술": 11,
    "해": 12,
}

TRAIT_LABELS: Sequence[str] = (
    "열정 에너지 예술 중독",
    "예민 직감 영적 불안",
    "감정기복 갈등 오해 고독",
    "강함 용감 충동 변화",
    "책임감 의리 완벽 자존심 인내",
    "충돌 자유 고집",
    "카리스마 승부욕 용감 외로움",
    "의지 솔직 직설 개성 고집 독립심",
)


@dataclass(frozen=True)
class PersonInfo:
    gender: int
    solar_year: int
    solar_month: int
    solar_day: int
    solar_hour: int = 12
    solar_minute: int = 0
    lunar_day_token: str | None = None


class SajuCalculationError(RuntimeError):
    """Raised when 사주 계산 과정에서 오류가 발생한 경우."""


def _require_file(path: Path) -> None:
    if not path.exists():
        raise FileNotFoundError(f"필수 파일을 찾을 수 없습니다: {path}")


_CALENDAR_DF: pd.DataFrame | None = None


def _load_calendar() -> pd.DataFrame:
    global _CALENDAR_DF
    if _CALENDAR_DF is None:
        _require_file(CALENDAR_FILE)
        _CALENDAR_DF = pd.read_csv(CALENDAR_FILE, encoding="euc-kr")
        # year, month, day 컬럼을 int 타입으로 변환
        if 'year' in _CALENDAR_DF.columns:
            _CALENDAR_DF['year'] = _CALENDAR_DF['year'].astype(int)
        if 'month' in _CALENDAR_DF.columns:
            _CALENDAR_DF['month'] = _CALENDAR_DF['month'].astype(int)
        if 'day' in _CALENDAR_DF.columns:
            _CALENDAR_DF['day'] = _CALENDAR_DF['day'].astype(int)
    return _CALENDAR_DF


@lru_cache(maxsize=1)
def _load_sky_model() -> Model:
    _require_file(SKY_MODEL_FILE)
    return load_model(SKY_MODEL_FILE, custom_objects={"mse": MeanSquaredError})


@lru_cache(maxsize=1)
def _load_earth_model() -> Model:
    _require_file(EARTH_MODEL_FILE)
    return load_model(EARTH_MODEL_FILE, custom_objects={"mse": MeanSquaredError})


def _get_api_key() -> str:
    return os.environ.get("LRSR_API_KEY", DEFAULT_OPEN_API_KEY)


def _fetch_lunar_day_token(year: int, month: int, day: int) -> str:
    params = {
        "ServiceKey": _get_api_key(),
        "solYear": f"{year}",
        "solMonth": f"{month:02d}",
        "solDay": f"{day:02d}",
    }
    response = requests.get(
        "http://apis.data.go.kr/B090041/openapi/service/LrsrCldInfoService/getLunCalInfo",
        params=params,
        timeout=10,
    )
    if response.status_code != requests.codes.ok:
        raise SajuCalculationError(
            f"음력 변환 API 호출 실패 (status={response.status_code})"
        )

    root = ET.fromstring(response.text)
    
    # 디버깅: XML 구조 확인
    try:
        item = root[1][0][0]  # type: ignore[index]
        print(f"API 응답 XML 항목 필드들:")
        for i, child in enumerate(item):
            print(f"  [{i}] {child.tag} = {child.text}")
    except (IndexError, AttributeError):
        print(f"API 응답 XML 구조:\n{ET.tostring(root, encoding='unicode')[:1000]}")
    
    # 원본 노트북 코드와 동일한 방식으로 접근: root[1][0][0][1].text
    try:
        # XML 구조: root[1] = body, root[1][0] = items, root[1][0][0] = item, root[1][0][0][1] = lunDay
        token = root[1][0][0][1].text  # type: ignore[index]
        print(f"root[1][0][0][1]에서 가져온 값: {token!r}")
    except (IndexError, AttributeError) as exc:
        # 대안: XPath로 찾기 시도
        try:
            token = root.find(".//lunDay").text  # type: ignore[union-attr]
            print(f"XPath로 찾은 lunDay 값: {token!r}")
        except AttributeError:
            print(f"API 응답 XML 구조:\n{ET.tostring(root, encoding='unicode')[:1000]}")
            raise SajuCalculationError("API 응답에서 음력일 정보를 찾지 못했습니다.") from exc

    if not token:
        print(f"API 응답에서 token이 None입니다. 전체 응답:\n{response.text[:500]}")
        raise SajuCalculationError("API 응답에서 음력일 정보가 비어있습니다.")
    
    # token이 숫자 문자열인 경우 처리 (예: "23" -> 실제로는 다른 필드를 확인해야 함)
    if token.isdigit():
        print(f"경고: API가 숫자만 반환했습니다: {token}. XML 구조를 확인합니다.")
        # 다른 필드들을 확인
        item = root[1][0][0]  # type: ignore[index]
        for i, child in enumerate(item):
            print(f"  필드 {i}: {child.tag} = {child.text}")
        raise SajuCalculationError(
            f"API 응답이 올바르지 않습니다. 숫자만 반환됨: {token!r}. "
            f"음력일 정보를 찾을 수 없습니다."
        )

    if len(token) < 2:
        raise SajuCalculationError(
            f"API 응답이 올바르지 않습니다. 받은 값: {token!r}"
        )

    # 천간/지지 조합인지 확인 (한글 2글자여야 함)
    if not (token[0] in SKY_MAP and token[1] in EARTH_MAP):
        print(f"경고: 받은 token '{token}'이 천간/지지 조합이 아닙니다.")
        raise SajuCalculationError(
            f"API 응답이 올바르지 않습니다. 천간/지지 조합이 아님: {token!r}"
        )

    return token[:2]


def _get_calendar_values(
    year: int, month: int, day: int, hour: int, minute: int
) -> Tuple[int, int, int, int]:
    calendar = _load_calendar().to_numpy(dtype=int, na_value=0)
    index = year - 1904
    if index < 0 or index >= calendar.shape[0]:
        raise SajuCalculationError(f"지원하지 않는 연도입니다: {year}")

    row = calendar[index]
    (
        _,
        b_y,
        c_y,
        d_y,
        e_y,
        f_y,
        g_y,
        h_y,
        i_y,
        j_y,
        k_y,
        l_y,
        m_y,
        n_y,
        o_y,
        p_y,
        q_y,
        r_y,
        s_y,
        t_y,
        u_y,
        v_y,
        w_y,
        x_y,
        y_y,
    ) = row[:25]

    y_value = year * 100 + month
    md_value = (day * 10000) + (hour * 100) + minute

    ry = (year - 1904) % 10
    ys = ry + 1
    if y_value < d_y:
        ys -= 1
    if y_value == d_y and md_value < e_y:
        ys -= 1
    if ys == 0:
        ys = 10

    ry2 = (year - 1990) % 12
    yg_lookup = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2]
    yg = yg_lookup[ry2]
    if y_value < d_y or (y_value == d_y and md_value < e_y):
        yg -= 1
    if yg == 0:
        yg = 12

    month_checks = [
        (b_y, c_y, 11, 12),
        (d_y, e_y, 12, 1),
        (f_y, g_y, 1, 2),
        (h_y, i_y, 2, 3),
        (j_y, k_y, 3, 4),
        (l_y, m_y, 4, 5),
        (n_y, o_y, 5, 6),
        (p_y, q_y, 6, 7),
        (r_y, s_y, 7, 8),
        (t_y, u_y, 8, 9),
        (v_y, w_y, 9, 10),
        (x_y, y_y, 10, 11),
    ]

    for start, change, before, after in month_checks:
        if y_value == start:
            mg = before if md_value < change else after
            break
    else:
        raise SajuCalculationError("월 지지 계산에 실패했습니다.")

    ys_to_ms = {1: 3, 2: 5, 3: 7, 4: 9, 5: 1, 6: 3, 7: 5, 8: 7, 9: 9, 10: 1}
    ms = ys_to_ms[ys] + (mg - 1)
    if ms > 10:
        ms -= 10

    yg = (yg + 2 - 1) % 12 + 1
    mg = (mg + 2 - 1) % 12 + 1

    return ys, yg, ms, mg


def _resolve_person_tokens(person: PersonInfo) -> List[int]:
    try:
        lunar_token = person.lunar_day_token or _fetch_lunar_day_token(
            person.solar_year, person.solar_month, person.solar_day
        )
    except Exception as e:
        print(f"음력일 토큰 가져오기 실패: {type(e).__name__}: {e}")
        raise SajuCalculationError(f"음력일 토큰을 가져올 수 없습니다: {e}") from e

    if not lunar_token or len(lunar_token) < 2:
        raise SajuCalculationError(
            f"음력일 토큰이 올바르지 않습니다: {lunar_token!r}"
        )

    sky_token = SKY_MAP.get(lunar_token[0])
    earth_token = EARTH_MAP.get(lunar_token[1])
    if sky_token is None or earth_token is None:
        print(f"천간/지지 매핑 실패: lunar_token={lunar_token!r}, sky_token={sky_token}, earth_token={earth_token}")
        raise SajuCalculationError(
            f"지원하지 않는 천간/지지 조합입니다: {lunar_token}"
        )

    try:
        ys, ye, ms, me = _get_calendar_values(
            person.solar_year,
            person.solar_month,
            person.solar_day,
            person.solar_hour,
            person.solar_minute,
        )
    except Exception as e:
        print(f"캘린더 값 계산 실패: {type(e).__name__}: {e}, year={person.solar_year}, month={person.solar_month}, day={person.solar_day}")
        raise SajuCalculationError(f"캘린더 값을 계산할 수 없습니다: {e}") from e
    
    return [ys, ye, ms, me, sky_token, earth_token]


def _one_hot(index: int, size: int) -> np.ndarray:
    return np.eye(size)[np.array(index - 1).reshape(-1)].flatten()


def _calculate_sky(i: int, j: int) -> np.ndarray:
    model = _load_sky_model()
    inputs = np.concatenate((_one_hot(i, 10), _one_hot(j, 10))).reshape(1, 20)
    return model.predict(inputs, verbose=0)


def _calculate_earth(i: int, j: int) -> np.ndarray:
    model = _load_earth_model()
    inputs = np.concatenate((_one_hot(i, 12), _one_hot(j, 12))).reshape(1, 24)
    return model.predict(inputs, verbose=0)


def _apply_penalties(
    token0: Sequence[int],
    token1: Sequence[int],
    gender0: int,
    gender1: int,
    base_score: np.ndarray,
) -> Tuple[float, List[float], List[float]]:
    score = float(base_score.item())
    sal0 = [0.0] * 8
    sal1 = [0.0] * 8

    p1 = 8.0
    p11 = 9.5
    p2 = 7.0
    p21 = 8.2
    p3 = 6.0
    p31 = 7.2
    p41 = 10.0
    p42 = 8.0
    p43 = 6.0
    p5 = 8.0
    p6 = 8.0
    p7 = 0.0
    p71 = 10.0
    p81 = 10.0
    p82 = 6.0
    p83 = 4.0

    a1 = token0[1]
    a2 = token0[3]
    a3 = token0[5]
    b1 = token1[1]
    b2 = token1[3]
    b3 = token1[5]

    def _male_penalty(value: float, gender: int, sal: List[float], idx: int, alt: float) -> None:
        nonlocal score
        penalty = value if gender == 1 else alt
        score -= penalty
        sal[idx] += penalty

    # --- p1/p11 logic ---
    def _p1_block(first: int, second: int, third: int, gender: int, sal: List[float]) -> None:
        if third == 3:
            if first in (6, 9):
                _male_penalty(p1, gender, sal, 0, p11)
            if second in (6, 9):
                _male_penalty(p1, gender, sal, 0, p11)
        if third == 7:
            if first in (2, 5, 7):
                _male_penalty(p1, gender, sal, 0, p11)
            if second in (2, 5, 7):
                _male_penalty(p1, gender, sal, 0, p11)
        if third == 2:
            if first in (7, 8, 11):
                _male_penalty(p1, gender, sal, 0, p11)
            if second in (7, 8, 11):
                _male_penalty(p1, gender, sal, 0, p11)

    _p1_block(a1, a2, a3, gender0, sal0)
    _p1_block(b1, b2, b3, gender1, sal1)

    # --- p2/p21 logic ---
    def _p2_block(first: int, second: int, third: int, gender: int, sal: List[float]) -> None:
        combos = {
            1: (10,),
            2: (7,),
            3: (8,),
            4: (9,),
            5: (12,),
            6: (11,),
            7: (2,),
            8: (3,),
            9: (4,),
            10: (1,),
            11: (6,),
            12: (5,),
        }
        if third in combos:
            if first in combos[third]:
                _male_penalty(p2, gender, sal, 1, p21)
            if second in combos[third]:
                _male_penalty(p2, gender, sal, 1, p21)

        if (
            (first == 1 and second == 10)
            or (first == 2 and second == 7)
            or (first == 3 and second == 8)
            or (first == 4 and second == 9)
            or (first == 5 and second == 12)
            or (first == 6 and second == 11)
            or (first == 10 and second == 1)
            or (first == 7 and second == 2)
            or (first == 8 and second == 3)
            or (first == 9 and second == 4)
            or (first == 12 and second == 5)
            or (first == 11 and second == 6)
        ):
            _male_penalty(p2, gender, sal, 1, p21)

    _p2_block(a1, a2, a3, gender0, sal0)
    _p2_block(b1, b2, b3, gender1, sal1)

    # --- p3/p31 logic ---
    def _p3_apply(primary: int, candidate: int, gender: int, sal: List[float]) -> None:
        combos = {
        1: (8,),
        2: (7,),
        3: (10,),
        4: (9,),
        5: (12,),
        6: (11,),
        7: (2,),
        8: (1,),
        9: (4,),
        10: (3,),
        11: (6,),
        12: (5,),
    }
        if primary in combos and candidate in combos[primary]:
            _male_penalty(p3, gender, sal, 2, p31)

    for primary, candidate, gender, sal in (
        (a1, a2, gender0, sal0),
        (a1, a3, gender0, sal0),
        (a2, a1, gender0, sal0),
        (a2, a3, gender0, sal0),
        (a3, a1, gender0, sal0),
        (a3, a2, gender0, sal0),
        (b1, b2, gender1, sal1),
        (b1, b3, gender1, sal1),
        (b2, b1, gender1, sal1),
        (b2, b3, gender1, sal1),
        (b3, b1, gender1, sal1),
        (b3, b2, gender1, sal1),
    ):
        _p3_apply(primary, candidate, gender, sal)

    # --- p4 logic ---
    def _p4_apply(first: int, second: int, third: int, sal: List[float]) -> None:
        nonlocal score
        if abs(third - second) == 6:
            score -= p41
            sal[3] += p41
        if abs(third - first) == 6:
            score -= p42
            sal[3] += p42
        if abs(first - second) == 6:
            score -= p43
            sal[3] += p43

    _p4_apply(a1, a2, a3, sal0)
    _p4_apply(b1, b2, b3, sal1)

    # --- p5 logic ---
    def _p5_apply(first: int, second: int, third: int, sal: List[float]) -> None:
        nonlocal score
        combos = {
        1: (4,),
        2: (11,),
        3: (6,),
        4: (1,),
        6: (9,),
        8: (11,),
        9: (6,),
        11: (8,),
    }
        if third in combos:
            if first in combos[third] or second in combos[third]:
                score -= p5
                sal[4] += p5
        if (
            (first == 1 and second == 4)
            or (first == 2 and second == 11)
            or (first == 3 and second == 6)
            or (first == 6 and second == 9)
            or (first == 8 and second == 11)
            or (first == 4 and second == 1)
            or (first == 11 and second == 2)
            or (first == 6 and second == 3)
            or (first == 9 and second == 6)
            or (first == 11 and second == 8)
        ):
            score -= p5
            sal[4] += p5

    _p5_apply(a1, a2, a3, sal0)
    _p5_apply(b1, b2, b3, sal1)

    # --- p6 logic ---
    def _p6_apply(first: int, second: int, third: int, sal: List[float]) -> None:
        nonlocal score
        combos = {
        7: (4,),
        5: (2,),
        4: (7,),
        2: (5,),
    }
        if third in combos:
            if first in combos[third] or second in combos[third]:
                score -= p6
                sal[5] += p6
        if (
            (first == 7 and second == 4)
            or (first == 5 and second == 2)
            or (first == 4 and second == 7)
            or (first == 2 and second == 5)
        ):
            score -= p6
            sal[5] += p6

    _p6_apply(a1, a2, a3, sal0)
    _p6_apply(b1, b2, b3, sal1)

    # --- p7/p71 logic ---
    def _p7_apply(token: Sequence[int], third: int, gender: int, sal: List[float]) -> None:
        combos = {
        5: (5,),
        4: (2,),
        3: (11,),
        2: (8,),
        1: (5,),
        10: (2,),
        9: (11,),
    }
        if third in combos and token[4] in combos[third]:
            _male_penalty(p7, gender, sal, 6, p71)

    _p7_apply(token0, a3, gender0, sal0)
    _p7_apply(token1, b3, gender1, sal1)

    # --- p8 logic (female only) ---
    def _p8_apply(token: Sequence[int], gender: int, sal: List[float], first: int, second: int, third: int) -> None:
        nonlocal score
        if gender == 1:
            return
        if (
            (token[4] == 9 and third == 5)
            or (token[4] == 5 and third == 11)
            or (token[4] == 7 and third in (5, 11))
        ):
            score -= p81
            sal[7] += p81
        if (
            (token[2] == 9 and second == 5)
            or (token[2] == 5 and second == 11)
            or (token[2] == 7 and second in (5, 11))
        ):
            score -= p82
            sal[7] += p82
        if (
            (token[0] == 9 and first == 5)
            or (token[0] == 5 and first == 11)
            or (token[0] == 7 and first in (5, 11))
        ):
            score -= p83
            sal[7] += p83

    _p8_apply(token0, gender0, sal0, a1, a2, a3)
    _p8_apply(token1, gender1, sal1, b1, b2, b3)

    return score, sal0, sal1


def preload_saju_resources() -> None:
    """
    FastAPI startup 시 호출되어 필요한 리소스를 미리 적재한다.
    """
    _load_calendar()
    _load_sky_model()
    _load_earth_model()


def _to_plain_dict(data: Any) -> Dict[str, Any]:
    """
    Convert incoming payloads (dict, Pydantic model 등) to a plain dict.
    """
    if hasattr(data, "model_dump") and callable(getattr(data, "model_dump")):
        return data.model_dump()
    if isinstance(data, dict):
        return dict(data)
    raise TypeError(f"지원하지 않는 데이터 타입입니다: {type(data)!r}")


def get_saju_eight_letters(user_info: Any, cal_df: pd.DataFrame, sky_h5: Model, earth_h5: Model) -> Dict[str, Any]:
    """
    사주 팔자를 계산하는 함수.
    
    Parameters
    ----------
    user_info : Any
        사용자 정보 (dict 또는 Pydantic model)
    cal_df : pd.DataFrame
        캘린더 데이터프레임
    sky_h5 : Model
        천간 모델
    earth_h5 : Model
        지지 모델
    
    Returns
    -------
    Dict[str, Any]
        사주 계산 결과
    """
    # 이 함수는 calculate_saju_report를 래핑하거나 별도 로직을 구현할 수 있습니다.
    # 현재는 calculate_saju_report를 호출하도록 구현합니다.
    # friend_info가 필요하므로 임시로 user_info를 사용합니다.
    return calculate_saju_report(user_info, user_info)


def calculate_saju_report(
    user_info: Any, friend_info: Any
) -> Dict[str, Any]:
    """
    hd2.ipynb의 핵심 로직을 기반으로 두 사람의 사주 궁합 리포트를 계산한다.
    """

    user_dict = _to_plain_dict(user_info)
    friend_dict = _to_plain_dict(friend_info)

    calendar_df = _load_calendar()

    def _cast_like(series: pd.Series, value: Any) -> Any:
        if pd.api.types.is_integer_dtype(series.dtype):
            return int(value)
        return str(value)

    year_series = calendar_df.iloc[:, 0]

    user_dict["solar_year"] = _cast_like(year_series, user_dict["solar_year"])
    friend_dict["solar_year"] = _cast_like(year_series, friend_dict["solar_year"])
    user_dict["solar_month"] = int(user_dict["solar_month"])
    friend_dict["solar_month"] = int(friend_dict["solar_month"])
    user_dict["solar_day"] = int(user_dict["solar_day"])
    friend_dict["solar_day"] = int(friend_dict["solar_day"])

    # Debug logs for CSV matching
    print(f"CSV 컬럼 목록: {calendar_df.columns.tolist()}")
    print(f"CSV 데이터 샘플:\n{calendar_df.head(1)}")
    print(
        "찾으려는 날짜: "
        f"{user_dict['solar_year']}년 {user_dict['solar_month']}월 {user_dict['solar_day']}일 / "
        f"{friend_dict['solar_year']}년 {friend_dict['solar_month']}월 {friend_dict['solar_day']}일"
    )
    year_column = calendar_df.columns[0]
    print(
        "CSV 연도 타입: "
        f"{calendar_df[year_column].dtype}, "
        f"입력 연도 타입: {type(user_dict['solar_year'])}"
    )

    required_keys = {"gender", "solar_year", "solar_month", "solar_day"}
    for label, payload in (("user_info", user_dict), ("friend_info", friend_dict)):
        missing = required_keys - payload.keys()
        if missing:
            raise SajuCalculationError(
                f"{label}에 필요한 키가 없습니다: {', '.join(sorted(missing))}"
            )

    person0 = PersonInfo(
        gender=int(user_dict["gender"]),
        solar_year=int(user_dict["solar_year"]),
        solar_month=int(user_dict["solar_month"]),
        solar_day=int(user_dict["solar_day"]),
        solar_hour=int(user_dict.get("solar_hour", 12)),
        solar_minute=int(user_dict.get("solar_minute", 0)),
        lunar_day_token=user_dict.get("lunar_day_token"),
    )
    person1 = PersonInfo(
        gender=int(friend_dict["gender"]),
        solar_year=int(friend_dict["solar_year"]),
        solar_month=int(friend_dict["solar_month"]),
        solar_day=int(friend_dict["solar_day"]),
        solar_hour=int(friend_dict.get("solar_hour", 12)),
        solar_minute=int(friend_dict.get("solar_minute", 0)),
        lunar_day_token=friend_dict.get("lunar_day_token"),
    )

    try:
        token0 = _resolve_person_tokens(person0)
    except Exception as e:
        print(f"사용자 토큰 해석 중 오류 발생: {type(e).__name__}: {e}")
        raise SajuCalculationError(f"사용자 정보 처리 중 오류: {e}") from e
    
    try:
        token1 = _resolve_person_tokens(person1)
    except Exception as e:
        print(f"친구 토큰 해석 중 오류 발생: {type(e).__name__}: {e}")
        raise SajuCalculationError(f"친구 정보 처리 중 오류: {e}") from e

    ys = _calculate_sky(token0[0], token1[0])
    ms = _calculate_sky(token0[2], token1[2])
    ds = _calculate_sky(token0[4], token1[4])
    ye = _calculate_earth(token0[1], token1[1])
    me = _calculate_earth(token0[3], token1[3])
    de = _calculate_earth(token0[5], token1[5])

    base_score = (0.6 * ys) + (4.5 * ds) + (1.0 * ye) + (1.5 * me) + (4.5 * de)
    original_score = float(base_score.item())

    final_score, sal0, sal1 = _apply_penalties(
        token0, token1, person0.gender, person1.gender, base_score
    )

    if sum(sal0) > 0 and sum(sal1) > 0:
        stress_score = 0.5 * (106 - original_score) + (original_score - final_score) * 1.8
    else:
        stress_score = 0.5 * (106 - original_score) + (original_score - final_score)

    def traits_from_sal(sal: Sequence[float]) -> List[str]:
        return [label for label, value in zip(TRAIT_LABELS, sal) if value > 0]

    return {
        "tokens": {
            "user": token0,
            "friend": token1,
        },
        "scores": {
            "original": original_score,
            "final": final_score,
            "stress": float(stress_score),
        },
        "traits": {
            "user": traits_from_sal(sal0),
            "friend": traits_from_sal(sal1),
        },
        "raw": {
            "sal0": sal0,
            "sal1": sal1,
            "ys": ys.tolist(),
            "ms": ms.tolist(),
            "ds": ds.tolist(),
            "ye": ye.tolist(),
            "me": me.tolist(),
            "de": de.tolist(),
        },
    }