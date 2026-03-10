import { TippingPage } from '@/components/dashboard/tippingPage';

export default async function PublicProfileRoute({
  params,
}: {
  params: { username: string };
}) {
  const resolved = await params;

  return <TippingPage username={resolved.username} />;
}
