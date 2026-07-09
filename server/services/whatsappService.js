const API_VERSION = "v21.0";

const getConfig = () => ({
  token: process.env.WHATSAPP_ACCESS_TOKEN,
  phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
  countryCode: process.env.WHATSAPP_DEFAULT_COUNTRY_CODE || "91",
});

const isConfigured = () => {
  const { token, phoneNumberId } = getConfig();
  return Boolean(token && phoneNumberId);
};

const normalizePhone = (phone) => {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return null;

  const { countryCode } = getConfig();
  if (digits.length === 10) return `${countryCode}${digits}`;
  return digits;
};

const graphUrl = (phoneNumberId, endpoint) =>
  `https://graph.facebook.com/${API_VERSION}/${phoneNumberId}/${endpoint}`;

const formatWhatsAppError = (message) => {
  if (/expired|validating access token|session has expired/i.test(message)) {
    return (
      "WhatsApp access token has expired. Generate a new token in Meta Developer Console " +
      "(WhatsApp → API Setup), update WHATSAPP_ACCESS_TOKEN in server/.env, then restart the server."
    );
  }
  if (/authentication error|invalid oauth|oauth/i.test(message)) {
    return (
      "WhatsApp authentication failed. Check WHATSAPP_ACCESS_TOKEN in server/.env — " +
      "generate a fresh token in Meta Developer Console → WhatsApp → API Setup."
    );
  }
  if (/not in allowed list/i.test(message)) {
    return (
      "Parent phone is not in your Meta WhatsApp test recipient list. " +
      "Add the number in Meta Developer Console → WhatsApp → API Setup, then try again."
    );
  }
  if (/re-engagement|24 hour|session/i.test(message)) {
    return (
      "WhatsApp could not deliver the message. In test mode, the parent may need to " +
      "message Test Number first to open a chat window."
    );
  }
  return message;
};

const sendTextMessage = async (to, body) => {
  const { token, phoneNumberId } = getConfig();

  const res = await fetch(graphUrl(phoneNumberId, "messages"), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body },
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(formatWhatsAppError(data.error?.message || "Failed to send WhatsApp text"));
  }
  return data;
};

const sendTreePlantedMessage = async ({ phone, parentName }) => {
  if (!isConfigured()) {
    throw new Error(
      "WhatsApp is not configured. Add WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID to server/.env"
    );
  }

  const to = normalizePhone(phone);
  if (!to) throw new Error("Parent phone number is missing or invalid");

  const body = [
    `Dear ${parentName},`,
    "",
    "Your child's tree has been planted.",
    "",
    "Thank you,",
    "One Child One Tree",
  ].join("\n");

  const result = await sendTextMessage(to, body);

  return {
    to,
    messageId: result.messages?.[0]?.id || null,
  };
};

module.exports = {
  isConfigured,
  sendTreePlantedMessage,
};
