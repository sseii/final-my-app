"""
빠른 데이터베이스 수정 스크립트
문제가 있는 레코드를 직접 수정합니다.
"""
import sqlite3
import sys

DB_PATH = r"C:\Project\final-my-app\backend\prisma\dev.db"

def quick_fix():
    """문제가 있는 데이터를 빠르게 수정"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        # 모든 사용자 조회
        cursor.execute("SELECT id, email, nickname, gender FROM User")
        users = cursor.fetchall()
        
        print(f"총 {len(users)}명의 사용자 확인 중...\n")
        
        for user in users:
            user_id, email, nickname, gender = user
            
            # nickname이 깨져있는지 확인 (한글이 깨진 경우)
            try:
                nickname.encode('utf-8').decode('utf-8')
            except:
                print(f"사용자 ID {user_id}: nickname 수정 필요 - {repr(nickname)}")
                # 기본값으로 수정
                cursor.execute("UPDATE User SET nickname = ? WHERE id = ?", (f"User{user_id}", user_id))
                print(f"  -> nickname을 'User{user_id}'로 수정")
            
            # gender가 깨져있는지 확인
            if gender:
                try:
                    gender.encode('utf-8').decode('utf-8')
                    # 허용된 값인지 확인
                    allowed = ['남성', '여성', 'male', 'female', '남자', '여자']
                    if gender not in allowed:
                        print(f"사용자 ID {user_id}: gender 수정 필요 - {repr(gender)}")
                        # 기본값으로 수정 (None)
                        cursor.execute("UPDATE User SET gender = ? WHERE id = ?", (None, user_id))
                        print(f"  -> gender를 NULL로 수정")
                except:
                    print(f"사용자 ID {user_id}: gender 수정 필요 - {repr(gender)}")
                    cursor.execute("UPDATE User SET gender = ? WHERE id = ?", (None, user_id))
                    print(f"  -> gender를 NULL로 수정")
        
        conn.commit()
        print("\n수정 완료!")
        
        # 최종 확인
        cursor.execute("SELECT COUNT(*) FROM User")
        total = cursor.fetchone()[0]
        print(f"\n총 사용자 수: {total}")
        
    except Exception as e:
        print(f"오류 발생: {e}")
        import traceback
        traceback.print_exc()
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    print("=" * 60)
    print("빠른 데이터베이스 수정 스크립트")
    print("=" * 60)
    print()
    quick_fix()
    print("\n완료되었습니다.")








