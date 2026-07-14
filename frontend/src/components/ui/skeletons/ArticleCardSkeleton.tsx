import { Skeleton } from '../ui/skeleton'
import { Card } from '../ui/card'

export function ArticleCardSkeleton() {
    return (
        <Card className="overflow-hidden">
            <div className="grid md:grid-cols-3">
                <Skeleton className="h-48 w-full md:h-full" />
                <div className="md:col-span-2 p-6">
                    <div className="flex gap-3 mb-3">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="mb-3 h-6 w-3/4" />
                    <Skeleton className="mb-4 h-4 w-full" />
                    <Skeleton className="mb-4 h-4 w-2/3" />
                    <Skeleton className="h-9 w-28" />
                </div>
            </div>
        </Card>
    )
}