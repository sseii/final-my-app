import React, { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import './attendance.css';

export default function AttendanceScreen() {
  const router = useRouter();
  const [attendanceDays, setAttendanceDays] = useState([]);
  const [lastAttendanceDate, setLastAttendanceDate] = useState(null);

  // 출석체크 데이터 로드
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];

    // 오늘 출석했는지 확인
    const hasAttendedToday = lastAttendanceDate === todayStr;

    // 출석 일수 계산
    const days = [];
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 6); // 최근 7일

    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dateOnly = new Date(date);
      dateOnly.setHours(0, 0, 0, 0);
      const todayOnly = new Date(today);
      todayOnly.setHours(0, 0, 0, 0);
      
      const isCompleted = dateOnly < todayOnly || (dateStr === todayStr && hasAttendedToday);
      
      days.push({
        day: i + 1,
        date,
        completed: isCompleted,
      });
    }

    setAttendanceDays(days);
  }, [lastAttendanceDate]);

  const handleAttendance = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];
    
    setLastAttendanceDate(todayStr);
    
    setAttendanceDays((prev) =>
      prev.map((day) => {
        const dayStr = day.date.toISOString().split('T')[0];
        if (dayStr === todayStr) {
          return { ...day, completed: true };
        }
        return day;
      })
    );
  };

  const completedDays = attendanceDays.filter((day) => day.completed).length;
  const isCompleted = completedDays === 7;

  // 달력 레이아웃
  const calendarLayout = attendanceDays.length >= 7
    ? [
        [attendanceDays[0], attendanceDays[1], attendanceDays[2]],
        [attendanceDays[5], attendanceDays[4], attendanceDays[3]],
        [attendanceDays[6]],
      ]
    : [[], [], []];

  return (
    <div className="screen">
      <div className="container">
        {/* Header */}
        <div className="header">
          <button onClick={() => router.back()} className="backButton">
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="headerTitle">출석체크</h1>
          <div className="headerSpacer" />
        </div>

        <div className="scroll">
          <div className="contentContainer">
            {/* Reward Info Box */}
            <div className="rewardBox">
              <p className="rewardText">7번 연속 출석하고</p>
              <p className="rewardAmount">1000코인 겟!</p>
              <p className="attendanceStatus">이번주 출석 현황</p>
            </div>

            {/* Attendance Progress */}
            {attendanceDays.length >= 7 && (
              <div className="progressContainer">
                {/* Row 1: 1일차, 2일차, 3일차 */}
                <div className="calendarRow">
                  {calendarLayout[0].map((day) => (
                    <div key={day.day} className="calendarItem">
                      <div className={`calendarIcon ${day.completed ? 'calendarIconCompleted' : ''}`}>
                        <svg className="icon large" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: day.completed ? '#3B82F6' : '#9CA3AF' }}>
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </div>
                      <span className="dayLabel">{day.day}일차</span>
                    </div>
                  ))}
                </div>

                {/* Row 2: 6일차, 5일차, 4일차 */}
                <div className="calendarRow">
                  {calendarLayout[1].map((day) => (
                    <div key={day.day} className="calendarItem">
                      <div className={`calendarIcon ${day.completed ? 'calendarIconCompleted' : ''}`}>
                        <svg className="icon large" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: day.completed ? '#3B82F6' : '#9CA3AF' }}>
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </div>
                      <span className="dayLabel">{day.day}일차</span>
                    </div>
                  ))}
                </div>

                {/* Row 3: 7일차 + 트로피 */}
                <div className="calendarRow">
                  {calendarLayout[2].map((day) => (
                    <React.Fragment key={day.day}>
                      <div className="calendarItem">
                        <div className={`calendarIcon ${day.completed ? 'calendarIconCompleted' : ''}`}>
                          <svg className="icon large" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: day.completed ? '#3B82F6' : '#9CA3AF' }}>
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                        </div>
                        <span className="dayLabel">{day.day}일차</span>
                      </div>
                      {isCompleted && (
                        <div className="trophyContainer">
                          <span className="trophyIcon">🏆</span>
                          <span className="successText">성공</span>
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {/* Completion Button */}
            {isCompleted && (
              <button className="completeButton" onClick={handleAttendance}>
                <span className="completeButtonText">출석 체크를 완료하였습니다</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

