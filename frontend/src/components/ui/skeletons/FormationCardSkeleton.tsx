import { Skeleton } from '../ui/skeleton'
import { Card, CardContent } from '../ui/card'

export function FormationCardSkeleton() {
    return (
        <Card className="overflow-hidden">
            <Skeleton className="h-48 w-full" />
            <CardContent className="p-6">
                <Skeleton className="mb-2 h-6 w-3/4" />
                <Skeleton className="mb-4 h-4 w-full" />
                <Skeleton className="mb-4 h-4 w-2/3" />
                <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-9 w-24" />
                </div>
            </CardContent>
        </Card>
    )
}