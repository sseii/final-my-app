"""
데이터베이스 데이터 검증 및 수정 스크립트
Prisma Studio 오류 해결을 위한 데이터 정리
"""
import sqlite3
import re
from datetime import datetime

DB_PATH = r"C:\Project\final-my-app\backend\prisma\dev.db"

def validate_birthdate(birthdate):
    """생년월일 형식 검증 (YYYY-MM-DD 또는 빈 문자열)"""
    if not birthdate or birthdate.strip() == "":
        return None
    # YYYY-MM-DD 형식 확인
    pattern = r'^\d{4}-\d{2}-\d{2}$'
    if re.match(pattern, birthdate.strip()):
        try:
            # 유효한 날짜인지 확인
            datetime.strptime(birthdate.strip(), '%Y-%m-%d')
            return birthdate.strip()
        except ValueError:
            return None
    return None

def validate_gender(gender):
    """성별 검증 (남성, 여성, 또는 None)"""
    if not gender:
        return None
    gender_clean = gender.strip()
    # 허용된 값만 통과
    allowed = ['남성', '여성', 'male', 'female', '남자', '여자']
    if gender_clean in allowed:
        return gender_clean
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
        for user in users:
            user_id, email, password, nickname, birthdate, gender, created_at, updated_at = user
            
            needs_update = False
            updates = {}
            
            # birthdate 검증 및 수정
            if birthdate:
                valid_birthdate = validate_birthdate(birthdate)
                if valid_birthdate != birthdate:
                    print(f"사용자 ID {user_id} ({email}): birthdate 수정 필요")
                    print(f"  기존: {birthdate}")
                    print(f"  수정: {valid_birthdate}")
                    updates['birthdate'] = valid_birthdate
                    needs_update = True
            
            # gender 검증 및 수정
            if gender:
                valid_gender = validate_gender(gender)
                if valid_gender != gender:
                    print(f"사용자 ID {user_id} ({email}): gender 수정 필요")
                    print(f"  기존: {gender}")
                    print(f"  수정: {valid_gender}")
                    updates['gender'] = valid_gender
                    needs_update = True
            
            # 업데이트 실행
            if needs_update:
                set_clauses = []
                params = []
                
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
                print(f"  ✓ 수정 완료\n")
        
        if fixed_count > 0:
            conn.commit()
            print(f"\n총 {fixed_count}개의 레코드를 수정했습니다.")
        else:
            print("\n수정할 데이터가 없습니다.")
        
        # 최종 검증
        print("\n최종 데이터 검증 중...")
        cursor.execute("SELECT COUNT(*) FROM User")
        total = cursor.fetchone()[0]
        print(f"총 사용자 수: {total}")
        
        # 문제가 있는 데이터 확인
        cursor.execute("SELECT id, email, birthdate, gender FROM User WHERE birthdate IS NOT NULL AND birthdate != ''")
        all_birthdates = cursor.fetchall()
        invalid_birthdates = []
        for user in all_birthdates:
            if not validate_birthdate(user[2]):
                invalid_birthdates.append(user)
        
        if invalid_birthdates:
            print(f"\n⚠ 경고: 여전히 잘못된 birthdate 형식이 {len(invalid_birthdates)}개 있습니다.")
            for user in invalid_birthdates:
                print(f"  ID {user[0]} ({user[1]}): {user[2]}")
        else:
            print("✓ 모든 birthdate 형식이 올바릅니다.")
        
    except Exception as e:
        print(f"오류 발생: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    print("=" * 60)
    print("데이터베이스 데이터 검증 및 수정 스크립트")
    print("=" * 60)
    print()
    fix_database()
    print("\n완료되었습니다.")

