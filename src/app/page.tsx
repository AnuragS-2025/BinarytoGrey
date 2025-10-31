import BinaryConverter from '@/components/binary-converter';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full items-start sm:items-center justify-center bg-background p-0 sm:p-4">
      <BinaryConverter />
    </main>
  );
}
