"""
사용자 ID 4를 제외한 모든 데이터 삭제 스크립트
"""
import sqlite3

DB_PATH = r"C:\Project\final-my-app\backend\prisma\dev.db"

def delete_all_except_id4():
    """사용자 ID 4를 제외한 모든 사용자 삭제"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        # 먼저 현재 상태 확인
        cursor.execute("SELECT COUNT(*) FROM User")
        total_before = cursor.fetchone()[0]
        print(f"삭제 전 총 사용자 수: {total_before}")
        
        # 사용자 ID 4 확인
        cursor.execute("SELECT id, email, nickname FROM User WHERE id = 4")
        user4 = cursor.fetchone()
        if user4:
            print(f"\n보존할 사용자 ID 4: {user4[1]} ({user4[2]})")
        else:
            print("\n사용자 ID 4를 찾을 수 없습니다.")
            return
        
        # 사용자 ID 4를 제외한 모든 사용자 삭제
        cursor.execute("DELETE FROM User WHERE id != 4")
        deleted_count = cursor.rowcount
        
        conn.commit()
        
        print(f"\n삭제 완료!")
        print(f"삭제된 사용자 수: {deleted_count}")
        
        # 최종 확인
        cursor.execute("SELECT COUNT(*) FROM User")
        total_after = cursor.fetchone()[0]
        print(f"남은 사용자 수: {total_after}")
        
        cursor.execute("SELECT id, email, nickname FROM User")
        remaining = cursor.fetchall()
        print("\n남은 사용자:")
        for user in remaining:
            print(f"  ID {user[0]}: {user[1]} ({user[2]})")
        
    except Exception as e:
        print(f"오류 발생: {e}")
        import traceback
        traceback.print_exc()
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    print("=" * 60)
    print("사용자 ID 4를 제외한 모든 데이터 삭제")
    print("=" * 60)
    print()
    delete_all_except_id4()
    print("\n완료되었습니다.")








