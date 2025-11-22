"""
고급 데이터베이스 수정 스크립트
잘못된 문자를 제거하고 데이터를 정리합니다.
"""
import sqlite3
import re
from datetime import datetime

DB_PATH = r"C:\Project\final-my-app\backend\prisma\dev.db"

def clean_string(value):
    """문자열에서 잘못된 문자 제거"""
    if not value:
        return None
    
    # 문자열로 변환
    cleaned = str(value).strip()
    
    # 빈 문자열이면 None 반환
    if not cleaned:
        return None
    
    # 제어 문자 제거 (탭, 개행 등은 유지하되 다른 제어 문자는 제거)
    # 하지만 birthdate나 gender 같은 경우는 제어 문자를 모두 제거
    cleaned = re.sub(r'[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]', '', cleaned)
    
    return cleaned if cleaned else None

def validate_and_fix_birthdate(birthdate):
    """생년월일 검증 및 수정"""
    if not birthdate:
        return None
    
    cleaned = clean_string(birthdate)
    if not cleaned:
        return None
    
    # YYYY-MM-DD 형식 확인
    pattern = r'^\d{4}-\d{2}-\d{2}$'
    if re.match(pattern, cleaned):
        try:
            # 유효한 날짜인지 확인
            datetime.strptime(cleaned, '%Y-%m-%d')
            return cleaned
        except ValueError:
            return None
    
    # 형식이 맞지 않으면 None 반환
    return None

def validate_and_fix_gender(gender):
    """성별 검증 및 수정"""
    if not gender:
        return None
    
    cleaned = clean_string(gender)
    if not cleaned:
        return None
    
    # 허용된 값만 통과
    allowed = ['남성', '여성', 'male', 'female', '남자', '여자']
    if cleaned in allowed:
        return cleaned
    
    # 매핑 시도
    gender_map = {
        'M': '남성',
        'F': '여성',
        'MALE': 'male',
        'FEMALE': 'female',
        '남': '남성',
        '여': '여성',
    }
    
    if cleaned.upper() in gender_map:
        return gender_map[cleaned.upper()]
    
    # 알 수 없는 값은 None으로 설정
    return None

def fix_database():
    """데이터베이스의 잘못된 데이터 수정"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        # User 테이블의 모든 데이터 조회
        cursor.execute("SELECT id, email, password, nickname, birthdate, gender, createdAt, updatedAt FROM User")
        users = cursor.fetchall()
        
        print(f"총 {len(users)}명의 사용자 데이터를 확인합니다...\n")
        
        fixed_count = 0
        deleted_count = 0
        
        for user in users:
            user_id, email, password, nickname, birthdate, gender, created_at, updated_at = user
            
            needs_update = False
            updates = {}
            
            # email 검증 (필수)
            if not email or not email.strip():
                print(f"사용자 ID {user_id}: email이 비어있어 삭제합니다.")
                cursor.execute("DELETE FROM User WHERE id = ?", (user_id,))
                deleted_count += 1
                continue
            
            # email 정리
            cleaned_email = clean_string(email)
            if cleaned_email != email:
                updates['email'] = cleaned_email
                needs_update = True
            
            # password 검증 (필수)
            if not password or not password.strip():
                print(f"사용자 ID {user_id} ({email}): password가 비어있어 삭제합니다.")
                cursor.execute("DELETE FROM User WHERE id = ?", (user_id,))
                deleted_count += 1
                continue
            
            # password 정리
            cleaned_password = clean_string(password)
            if cleaned_password != password:
                updates['password'] = cleaned_password
                needs_update = True
            
            # nickname 검증 (필수)
            if not nickname or not nickname.strip():
                print(f"사용자 ID {user_id} ({email}): nickname이 비어있어 삭제합니다.")
                cursor.execute("DELETE FROM User WHERE id = ?", (user_id,))
                deleted_count += 1
                continue
            
            # nickname 정리
            cleaned_nickname = clean_string(nickname)
            if cleaned_nickname != nickname:
                updates['nickname'] = cleaned_nickname
                needs_update = True
            
            # birthdate 검증 및 수정
            fixed_birthdate = validate_and_fix_birthdate(birthdate)
            if fixed_birthdate != birthdate:
                print(f"사용자 ID {user_id} ({email}): birthdate 수정")
                print(f"  기존: {repr(birthdate)}")
                print(f"  수정: {fixed_birthdate}")
                updates['birthdate'] = fixed_birthdate
                needs_update = True
            
            # gender 검증 및 수정
            fixed_gender = validate_and_fix_gender(gender)
            if fixed_gender != gender:
                print(f"사용자 ID {user_id} ({email}): gender 수정")
                print(f"  기존: {repr(gender)}")
                print(f"  수정: {fixed_gender}")
                updates['gender'] = fixed_gender
                needs_update = True
            
            # 업데이트 실행
            if needs_update:
                set_clauses = []
                params = []
                
                if 'email' in updates:
                    set_clauses.append("email = ?")
                    params.append(updates['email'])
                
                if 'password' in updates:
                    set_clauses.append("password = ?")
                    params.append(updates['password'])
                
                if 'nickname' in updates:
                    set_clauses.append("nickname = ?")
                    params.append(updates['nickname'])
                
                if 'birthdate' in updates:
                    set_clauses.append("birthdate = ?")
                    params.append(updates['birthdate'])
                
                if 'gender' in updates:
                    set_clauses.append("gender = ?")
                    params.append(updates['gender'])
                
                params.append(user_id)
                
                update_sql = f"UPDATE User SET {', '.join(set_clauses)} WHERE id = ?"
                cursor.execute(update_sql, params)
                fixed_count += 1
                print(f"  [OK] 수정 완료\n")
        
        if fixed_count > 0 or deleted_count > 0:
            conn.commit()
            print(f"\n총 {fixed_count}개의 레코드를 수정했습니다.")
            if deleted_count > 0:
                print(f"총 {deleted_count}개의 레코드를 삭제했습니다.")
        else:
            print("\n수정할 데이터가 없습니다.")
        
        # 최종 검증
        print("\n최종 데이터 검증 중...")
        cursor.execute("SELECT COUNT(*) FROM User")
        total = cursor.fetchone()[0]
        print(f"총 사용자 수: {total}")
        
        # 모든 필드가 올바른지 확인
        cursor.execute("SELECT id, email, password, nickname, birthdate, gender FROM User")
        all_users = cursor.fetchall()
        
        issues_found = False
        for user in all_users:
            user_id, email, password, nickname, birthdate, gender = user
            
            # 필수 필드 확인
            if not email or not password or not nickname:
                print(f"[WARNING] 사용자 ID {user_id}에 필수 필드가 비어있습니다.")
                issues_found = True
            
            # birthdate 형식 확인
            if birthdate and birthdate.strip():
                if not validate_and_fix_birthdate(birthdate):
                    print(f"[WARNING] 사용자 ID {user_id}의 birthdate 형식이 잘못되었습니다: {repr(birthdate)}")
                    issues_found = True
        
        if not issues_found:
            print("[OK] 모든 데이터가 올바른 형식입니다.")
        
    except Exception as e:
        print(f"오류 발생: {e}")
        import traceback
        traceback.print_exc()
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    print("=" * 60)
    print("고급 데이터베이스 수정 스크립트")
    print("=" * 60)
    print()
    fix_database()
    print("\n완료되었습니다.")

