'use client';

import dynamic from 'next/dynamic';

const AdminGrowthAnalytics = dynamic(() => import('@/components/dashboard/AdminGrowthAnalytics'), {
    ssr: false,
    loading: () => <div className="animate-pulse h-64 bg-slate-900/40 rounded-2xl" />
});

export default function AdminGrowthAnalyticsClient(props) {
    return <AdminGrowthAnalytics {...props} />;
}