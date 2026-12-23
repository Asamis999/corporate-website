// モーダル関連の機能を管理するスクリプト

/**
 * モーダル初期化関数 - 全ページで利用可能
 */
window.initContactModal = function() {
  console.log('モーダル初期化関数実行');
  
  // モーダル要素の存在確認と取得
  const modal = document.getElementById('contact-modal');
  if (!modal) {
    console.error('モーダル要素が見つかりません');
    return;
  }

  initContactForm(modal.querySelector('#contact-form'));
  if (modal.dataset.modalInitialized) return;
  modal.dataset.modalInitialized = 'true';
  
  // モーダル要素を見つけたらスタイルを確実に設定
  console.log('モーダル要素を見つけました', modal);
  
  // モーダルの初期スタイルを確実に設定
  modal.style.display = 'none';
  modal.style.position = 'fixed';
  modal.style.top = '0';
  modal.style.left = '0';
  modal.style.width = '100%';
  modal.style.height = '100%';
  modal.style.zIndex = '10010';
  modal.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
  modal.style.overflow = 'auto';
  
  // モーダル表示用CSSがあるか確認し、なければ追加
  if (!document.querySelector('link[href*="modal.css"]')) {
    const modalCssLink = document.createElement('link');
    modalCssLink.rel = 'stylesheet';
    modalCssLink.type = 'text/css';
    modalCssLink.href = '/assets/css/modal.css';
    document.head.appendChild(modalCssLink);
    console.log('モーダルCSSを追加しました');
  }
  
  // モーダルを開くグローバル関数
  window.openContactModal = function() {
    // モーダル要素を再取得（DOM変更に対応するため）
    const modalElement = document.getElementById('contact-modal');
    
    if (modalElement) {
      // モーダルスタイルを明示的に設定
      modalElement.style.display = 'block';
      modalElement.style.position = 'fixed';
      modalElement.style.top = '0';
      modalElement.style.left = '0';
      modalElement.style.width = '100%';
      modalElement.style.height = '100%';
      modalElement.style.zIndex = '10010';
      modalElement.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
      modalElement.style.overflow = 'auto';
      
      // 背景スクロールを無効化
      document.body.style.overflow = 'hidden';
      
      console.log('モーダルを開きました');
    } else {
      console.error('モーダル要素が見つかりません（開く操作）');
    }
  };
  
  // モーダルを閉じる関数
  window.closeModal = function() {
    if (modal) {
      modal.style.display = 'none';
      document.body.style.overflow = ''; // スクロール復活
    } else {
      console.error('モーダル要素が見つかりません (閉じる操作)');
    }
  };
  
  // モーダル外をクリックした時にモーダルを閉じる
  window.addEventListener('click', function(event) {
    if (event.target === modal) {
      closeModal();
    }
  });
  
  // Escキーを押した時にモーダルを閉じる
  document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
      closeModal();
    }
  });
  
  console.log('モーダル初期化完了');
};

function initContactForm(contactForm) {
  if (!contactForm || contactForm.dataset.contactInitialized) return;
  contactForm.dataset.contactInitialized = 'true';

  const submitButton = contactForm.querySelector('.btn-submit');
  const submitLabel = submitButton.textContent;
  const modal = contactForm.closest('#contact-modal');
  let submitting = false;
  let submissionMessage;

  contactForm.addEventListener('submit', function(event) {
    event.preventDefault();
    if (submitting) return;
    if (submissionMessage) {
      submissionMessage.remove();
      submissionMessage = null;
    }
    if (validateForm()) sendFormData();
  });
  
  // フォーム検証関数
  function validateForm() {
    let isValid = true;
    const requiredFields = contactForm.querySelectorAll('[required]');
    let firstInvalidField = null;
    
    // エラーメッセージをクリア
    const errorMessages = contactForm.querySelectorAll('.error-message');
    errorMessages.forEach(message => message.remove());
    
    // 入力フィールドのエラースタイルをクリア
    const formFields = contactForm.querySelectorAll('input, select, textarea');
    formFields.forEach(field => field.classList.remove('error'));
    
    // 必須フィールドのチェック
    requiredFields.forEach(field => {
      let fieldValid = true;

      // checkbox / radio は value ではなく checked で判定
      if (field.type === 'checkbox' || field.type === 'radio') {
        fieldValid = field.checked;
      } else {
        fieldValid = !!field.value && !!field.value.trim();
      }

      if (!fieldValid) {
        isValid = false;
        field.classList.add('error');

        if (!firstInvalidField) {
          firstInvalidField = field;
        }
        
        // エラーメッセージの追加
        const errorMessage = document.createElement('div');
        errorMessage.className = 'error-message';
        errorMessage.textContent = '必須項目です';
        field.parentNode.appendChild(errorMessage);
      }
    });
    
    // メールアドレスの形式チェック
    const emailField = document.getElementById('email');
    if (emailField && emailField.value.trim() && !validateEmail(emailField.value)) {
      isValid = false;
      emailField.classList.add('error');

      if (!firstInvalidField) {
        firstInvalidField = emailField;
      }
      
      const errorMessage = document.createElement('div');
      errorMessage.className = 'error-message';
      errorMessage.textContent = '有効なメールアドレスを入力してください';
      emailField.parentNode.appendChild(errorMessage);
    }

    // エラーがある場合は先頭へフォーカスし、簡易アラート
    if (!isValid) {
      if (firstInvalidField && typeof firstInvalidField.focus === 'function') {
        firstInvalidField.focus();
      }
      alert('必須項目を入力（選択）してください。');
    }
    
    return isValid;
  }
  
  // メールアドレス検証関数
  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }
  
  async function sendFormData() {
    const formData = new FormData(contactForm);
    if (!formData.get('form-name')) {
      formData.append('form-name', contactForm.getAttribute('name') || 'contact');
    }

    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = '送信中...';

    const actionUrl = contactForm.getAttribute('action') || window.location.pathname || '/';

    try {
      const response = await fetch(actionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams(formData).toString()
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const message = showSubmissionMessage(
        'success-message',
        'お問い合わせありがとうございます。内容を確認次第、担当者からご連絡いたします。'
      );
      window.alert(`送信が完了しました。\n\n${message.textContent}`);
      contactForm.reset();

      if (modal) {
        setTimeout(() => {
          if (submissionMessage === message) {
            window.closeModal();
            message.remove();
            submissionMessage = null;
          }
        }, 3000);
      }
    } catch (error) {
      console.error('フォーム送信エラー:', error);
      showSubmissionMessage('error-message', '送信に失敗しました。時間をおいて再度お試しください。');
    } finally {
      submitting = false;
      submitButton.disabled = false;
      submitButton.textContent = submitLabel;
    }
  }

  function showSubmissionMessage(className, text) {
    const message = document.createElement('div');
    message.className = className;
    message.setAttribute('role', className === 'error-message' ? 'alert' : 'status');
    message.textContent = text;
    contactForm.appendChild(message);
    message.scrollIntoView({ block: 'nearest' });
    submissionMessage = message;
    return message;
  }
}

function initContact() {
  if (document.getElementById('contact-modal')) {
    window.initContactModal();
  } else {
    initContactForm(document.getElementById('contact-form'));
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContact);
} else {
  initContact();
}
