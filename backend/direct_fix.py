"""
직접 데이터베이스 수정 스크립트
문제가 있는 레코드를 명시적으로 수정합니다.
"""
import sqlite3

DB_PATH = r"C:\Project\final-my-app\backend\prisma\dev.db"

def direct_fix():
    """문제가 있는 레코드를 직접 수정"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        # 사용자 ID 4번 확인 및 수정
        cursor.execute("SELECT id, email, nickname, gender FROM User WHERE id = 4")
        user = cursor.fetchone()
        
        if user:
            user_id, email, nickname, gender = user
            print(f"사용자 ID {user_id} 확인:")
            print(f"  Email: {email}")
            print(f"  Nickname: {repr(nickname)}")
            print(f"  Gender: {repr(gender)}")
            
            # nickname이 깨져있으면 수정
            if nickname and ('�' in str(nickname) or len(str(nickname).encode('utf-8', errors='replace')) != len(str(nickname))):
                print(f"\n  -> Nickname 수정: '{nickname}' -> 'User4'")
                cursor.execute("UPDATE User SET nickname = ? WHERE id = ?", ('User4', user_id))
            
            # gender가 깨져있거나 잘못된 값이면 NULL로 설정
            if gender and (gender not in ['남성', '여성', 'male', 'female', '남자', '여자'] or '�' in str(gender)):
                print(f"  -> Gender 수정: '{gender}' -> NULL")
                cursor.execute("UPDATE User SET gender = ? WHERE id = ?", (None, user_id))
            
            conn.commit()
            print("\n수정 완료!")
        else:
            print("사용자 ID 4를 찾을 수 없습니다.")
        
        # 모든 사용자 확인
        print("\n모든 사용자 확인:")
        cursor.execute("SELECT id, email, nickname, gender FROM User")
        users = cursor.fetchall()
        for user in users:
            user_id, email, nickname, gender = user
            print(f"  ID {user_id}: {email} | {nickname} | {gender}")
        
    except Exception as e:
        print(f"오류 발생: {e}")
        import traceback
        traceback.print_exc()
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    print("=" * 60)
    print("직접 데이터베이스 수정 스크립트")
    print("=" * 60)
    print()
    direct_fix()
    print("\n완료되었습니다.")








