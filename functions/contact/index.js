const fieldLabels = {
  'form-name': 'フォーム名',
  company: '会社名・組織名',
  'company-furigana': '会社名・組織名のふりがな',
  name: 'お名前',
  'name-furigana': 'お名前のふりがな',
  phone: '電話番号',
  email: 'メールアドレス',
  address: '事業所の住所',
  chat: 'チャット連絡をご希望の場合',
  'request-type': 'ご希望内容',
  service: 'ご希望のサービス',
  deadline: 'ご希望納期',
  budget: 'ご予算と目安',
  product: '商品名称',
  'product-url': '商品情報URL',
  website: 'Webサイト URL',
  'sales-info': '販売をお考えの商品・サービス情報',
  message: 'ご質問・ご要望',
  'privacy-agree': '個人情報の取り扱いへの同意'
};

const requiredFields = ['company', 'name', 'phone', 'email', 'request-type', 'service', 'privacy-agree'];
const fullFormRequiredFields = ['company-furigana', 'name-furigana', 'address', 'product'];
const requestTypes = ['new', 'renewal', 'operation', 'quote', 'contract', 'other'];
const services = ['ec-shopify', 'ec-growth', 'marketplace', 'lp', 'ad', 'crm', 'ab-test', 'other'];

export async function onRequestPost({ request, env }) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ ok: false, error: 'Invalid form data' }, { status: 400 });
  }

  if (form.getAll('bot-field').some(Boolean)) {
    return Response.json({ ok: true });
  }

  const fields = Object.fromEntries(Object.keys(fieldLabels).map(name => [name, form.get(name) ?? '']));
  const isSharedModal = form.has('website');
  if (Object.values(fields).some(value => typeof value !== 'string') ||
      requiredFields.some(name => !fields[name].trim()) ||
      (!isSharedModal && fullFormRequiredFields.some(name => !fields[name].trim())) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) ||
      !requestTypes.includes(fields['request-type']) ||
      !services.includes(fields.service) ||
      fields['privacy-agree'] !== 'on') {
    return Response.json({ ok: false, error: 'Missing or invalid form fields' }, { status: 400 });
  }

  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.CONTACT_FROM_EMAIL?.trim();
  const to = (env.CONTACT_TO_EMAIL || '').split(',').map(email => email.trim()).filter(Boolean);
  if (!apiKey || !from || !to.length) {
    return Response.json({ ok: false, error: 'Server email configuration is missing' }, { status: 500 });
  }

  const text = Object.entries(fieldLabels)
    .filter(([name]) => form.has(name))
    .map(([name, label]) => `■${label}\n${fields[name]}`)
    .join('\n\n');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: fields.email,
        subject: 'ウェブサイトからのお問い合わせ',
        text
      })
    });
    if (!response.ok) throw new Error('Resend rejected inquiry');
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: 'Failed to send inquiry' }, { status: 502 });
  }
}
