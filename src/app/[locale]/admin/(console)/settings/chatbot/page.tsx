import { ChatbotScreen } from '@/components/admin/settings/chatbot-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('chatbot');

export default async function ChatbotPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <ChatbotScreen />;
}
