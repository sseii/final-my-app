"""
데이터베이스 데이터 확인 스크립트
문제가 있는 데이터를 찾아서 보여줍니다.
"""
import sqlite3
import re
from datetime import datetime

DB_PATH = r"C:\Project\final-my-app\backend\prisma\dev.db"

def check_database():
    """데이터베이스의 데이터 확인"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        # User 테이블의 모든 데이터 조회
        cursor.execute("SELECT id, email, nickname, birthdate, gender, createdAt, updatedAt FROM User")
        users = cursor.fetchall()
        
        print(f"총 {len(users)}명의 사용자 데이터:\n")
        print("=" * 80)
        
        for user in users:
            user_id, email, nickname, birthdate, gender, created_at, updated_at = user
            
            # birthdate 검증
            birthdate_pattern = r'^\d{4}-\d{2}-\d{2}$'
            is_invalid_birthdate = birthdate and not re.match(birthdate_pattern, birthdate.strip()) if birthdate else False
            warning_text = '⚠ 잘못된 형식' if is_invalid_birthdate else ''
            
            print(f"\n사용자 ID: {user_id}")
            print(f"  Email: {email}")
            print(f"  Nickname: {nickname}")
            print(f"  Birthdate: {birthdate} {warning_text}")
            print(f"  Gender: {gender}")
            print(f"  Created: {created_at}")
            print(f"  Updated: {updated_at}")
            
            # 문제 확인
            issues = []
            if birthdate and birthdate.strip():
                birthdate_pattern_check = r'^\d{4}-\d{2}-\d{2}$'
                if not re.match(birthdate_pattern_check, birthdate.strip()):
                    issues.append(f"잘못된 birthdate 형식: {birthdate}")
                else:
                    try:
                        datetime.strptime(birthdate.strip(), '%Y-%m-%d')
                    except ValueError:
                        issues.append(f"유효하지 않은 날짜: {birthdate}")
            
            if gender and gender.strip():
                allowed = ['남성', '여성', 'male', 'female', '남자', '여자']
                if gender.strip() not in allowed:
                    issues.append(f"예상치 못한 gender 값: {gender}")
            
            if issues:
                print(f"  ⚠ 문제:")
                for issue in issues:
                    print(f"    - {issue}")
        
        print("\n" + "=" * 80)
        
    except Exception as e:
        print(f"오류 발생: {e}")
        import traceback
        traceback.print_exc()
    finally:
        conn.close()

if __name__ == "__main__":
    print("=" * 80)
    print("데이터베이스 데이터 확인 스크립트")
    print("=" * 80)
    print()
    check_database()
    print("\n완료되었습니다.")

