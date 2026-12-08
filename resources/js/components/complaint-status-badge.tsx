import { Badge } from '@/components/ui/badge';
import { STATUS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { ComplaintStatus } from '@/types';

export function ComplaintStatusBadge({ status }: { status: ComplaintStatus }) {
    return (
        <Badge variant="outline" className={cn('border-transparent font-medium', STATUS_META[status].className)}>
            {STATUS_META[status].label}
        </Badge>
    );
}