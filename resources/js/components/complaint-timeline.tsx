import { ComplaintStatusBadge } from '@/components/complaint-status-badge';
import { STATUS_META } from '@/lib/constants';
import type { ComplaintLog } from '@/types';

export function ComplaintTimeline({ logs }: { logs: ComplaintLog[] }) {
    return (
        <ol className="relative ml-2 space-y-5 border-l pl-6">
            {logs.map((log) => (
                <li key={log.id} className="relative">
                    <span
                        className="absolute -left-[31px] top-1 h-3 w-3 rounded-full ring-4 ring-background"
                        style={{ background: STATUS_META[log.status_ke].color }}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                        <ComplaintStatusBadge status={log.status_ke} />
                        <time className="text-xs text-muted-foreground">
                            {new Date(log.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                        </time>
                    </div>
                    {log.catatan && <p className="mt-1 text-sm">{log.catatan}</p>}
                    <p className="text-xs text-muted-foreground">oleh {log.user?.name ?? 'Sistem'}</p>
                </li>
            ))}
        </ol>
    );
}