import React from 'react';
import AppTopHeader from '@/components/AppTopHeader';
import { useRouter } from 'expo-router';
import './settings.css';

export default function SettingsScreen() {
  const router = useRouter();

  return (
    <div className="screen">
      <AppTopHeader title="설정" onBack={() => router.back()} />
      <div className="scroll">
        <div className="container">
          <button className="item" onClick={() => router.push('/terms')}>
            <span className="itemText">이용 약관 및 정책</span>
            <span className="itemArrow">›</span>
          </button>
          <div className="item">
            <span className="itemText">버전 v 1.0.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}

