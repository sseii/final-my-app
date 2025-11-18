import React from 'react';
import AppTopHeader from '@/components/AppTopHeader';
import { useRouter } from 'expo-router';
import './terms.css';

const placeholderTerms = `
제1조 (목적)
이 약관은 나만의 관계비서(이하 "서비스")가 제공하는 제반 서비스의 이용과 관련하여 필요한 조건, 절차 및 기타 사항을 규정함을 목적으로 합니다.

제2조 (정의)
1. "회원"이란 서비스에 접속하여 이 약관에 따라 제공하는 서비스를 이용하는 이용자를 의미합니다.
2. "콘텐츠"란 회원이 서비스 내에서 제공하거나 이용할 수 있는 모든 자료를 의미합니다.

제3조 (약관의 게시와 개정)
1. 서비스는 이 약관의 내용을 회원이 쉽게 알 수 있도록 서비스 초기 화면에 게시합니다.
2. 서비스는 필요한 경우 관련 법령을 준수하는 범위에서 본 약관을 개정할 수 있습니다.

제4조 (서비스의 제공)
1. 서비스는 연중무휴, 1일 24시간 제공함을 원칙으로 합니다.
2. 서비스는 시스템 점검 등 필요한 경우 일시적으로 서비스 제공을 중단할 수 있습니다.

제5조 (회원의 의무)
회원은 다음 각 호의 행위를 하여서는 안 됩니다.
1. 타인의 정보를 도용하는 행위
2. 서비스가 제공하는 정보를 무단으로 변경하는 행위
3. 기타 법령에 위반되는 행위

제6조 (개인정보 보호)
서비스는 회원의 개인정보를 보호하기 위해 개인정보보호법 등 관계 법령에서 정하는 바를 준수합니다.

부칙
이 약관은 2025년 1월 1일부터 시행합니다.
`;

export default function TermsScreen() {
  const router = useRouter();

  return (
    <div className="screen">
      <AppTopHeader title="이용 약관 및 정책" onBack={() => router.back()} />
      <div className="scroll">
        <div className="container">
          <p className="body">{placeholderTerms}</p>
        </div>
      </div>
    </div>
  );
}

