import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, Pressable, Alert } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

export default function WeeklyReportModal({ visible, friendName = '이00', onClose, onComplete }) {
  const [chatCount, setChatCount] = useState(1);
  const [showSecondMessage, setShowSecondMessage] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleChatCountChange = (delta) => {
    const newCount = chatCount + delta;
    if (newCount >= 0 && newCount <= 999) {
      setChatCount(newCount);
    }
  };

  const handleChatCountInput = (value) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned === '' || (parseInt(cleaned) >= 0 && parseInt(cleaned) <= 999)) {
      setChatCount(cleaned === '' ? 0 : parseInt(cleaned));
    }
  };

  const handleSubmit = () => {
    if (chatCount <= 0) {
      Alert.alert('경고', '대화 횟수를 입력해주세요.');
      return;
    }
    
    setShowSecondMessage(true);
    setIsProcessing(true);
    
    // 2초 후 주간리포트 화면으로 이동
    setTimeout(() => {
      setIsProcessing(false);
      onComplete(chatCount);
    }, 2000);
  };

  const handleClose = () => {
    setChatCount(1);
    setShowSecondMessage(false);
    setIsProcessing(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Close Button */}
          <Pressable 
            style={styles.closeButton}
            onPress={handleClose}
          >
            <MaterialIcons name="close" size={24} color="#6B7280" />
          </Pressable>

          {/* Chat Content */}
          <View style={styles.chat}>
            {/* First Message */}
            <View style={styles.message}>
              <View style={styles.avatar}>
                <MaterialIcons name="person" size={24} color="#6B7280" />
              </View>
              <View style={styles.bubble}>
                <Text style={styles.text}>
                  {friendName}님과 대화를 몇번 하셨나요?
                </Text>
              </View>
            </View>

            {/* Number Input */}
            <View style={styles.inputWrapper}>
              <View style={styles.numberInput}>
                <TextInput
                  style={styles.numberField}
                  value={chatCount.toString()}
                  onChangeText={handleChatCountInput}
                  keyboardType="number-pad"
                  maxLength={3}
                />
                <View style={styles.numberControls}>
                  <Pressable
                    style={[styles.numberBtn, styles.numberBtnUp, chatCount >= 999 && styles.numberBtnDisabled]}
                    onPress={() => handleChatCountChange(1)}
                    disabled={chatCount >= 999}
                  >
                    <MaterialIcons name="keyboard-arrow-up" size={16} color={chatCount >= 999 ? "#9CA3AF" : "#6B7280"} />
                  </Pressable>
                  <View style={styles.numberBtnDivider} />
                  <Pressable
                    style={[styles.numberBtn, styles.numberBtnDown, chatCount <= 0 && styles.numberBtnDisabled]}
                    onPress={() => handleChatCountChange(-1)}
                    disabled={chatCount <= 0}
                  >
                    <MaterialIcons name="keyboard-arrow-down" size={16} color={chatCount <= 0 ? "#9CA3AF" : "#6B7280"} />
                  </Pressable>
                </View>
              </View>
            </View>

            {/* Second Message */}
            {showSecondMessage && (
              <View style={[styles.message, styles.messageSecond]}>
                <View style={styles.avatar}>
                  <MaterialIcons name="person" size={24} color="#6B7280" />
                </View>
                <View style={styles.bubble}>
                  <Text style={styles.text}>
                    잠시만요.. 🌿 대화를 바탕으로 주간 리포트를 작성할게요
                  </Text>
                </View>
              </View>
            )}

            {/* Message Input Field */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.messageInput}
                placeholder="메시지..."
                placeholderTextColor="#9CA3AF"
                editable={!showSecondMessage}
              />
              {!showSecondMessage && (
                <Pressable
                  style={styles.sendButton}
                  onPress={handleSubmit}
                >
                  <Text style={styles.sendButtonText}>전송</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  chat: {
    paddingTop: 8,
    gap: 12,
  },
  message: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  messageSecond: {
    opacity: 0,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 12,
    maxWidth: '80%',
  },
  text: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginLeft: 48,
  },
  numberInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  numberField: {
    width: 60,
    padding: 8,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  numberControls: {
    flexDirection: 'column',
    borderLeftWidth: 1,
    borderLeftColor: '#E5E7EB',
    width: 24,
  },
  numberBtn: {
    width: 24,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberBtnUp: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  numberBtnDown: {
    // No border needed
  },
  numberBtnDivider: {
    height: 0,
  },
  numberBtnDisabled: {
    opacity: 0.3,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  messageInput: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  sendButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#111827',
    borderRadius: 20,
  },
  sendButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
