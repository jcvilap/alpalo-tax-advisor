import nextDynamic from 'next/dynamic';

// Force dynamic rendering to avoid SSR issues with zustand
export const dynamic = 'force-dynamic';

// Dynamic import to prevent SSR issues with zustand
const TaxOptimizer = nextDynamic(() => import('@/components/TaxOptimizer'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading Tax Optimizer...</p>
      </div>
    </div>
  ),
});

export default function Home() {
  return <TaxOptimizer />;
}
