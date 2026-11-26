'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PerformanceReviewItem } from '@/types/modules.types';
import { Star, Award } from 'lucide-react';
import { toast } from 'sonner';

interface PerformanceReviewModalProps {
  review: PerformanceReviewItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveReview: (id: string, managerRating: number, finalRating: number) => void;
}

export function PerformanceReviewModal({
  review,
  open,
  onOpenChange,
  onSaveReview,
}: PerformanceReviewModalProps) {
  const [managerRating, setManagerRating] = React.useState('4.5');
  const [finalRating, setFinalRating] = React.useState('4.5');
  const [comments, setComments] = React.useState('');

  if (!review) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveReview(review.id, Number(managerRating), Number(finalRating));
    toast.success(`Performance appraisal completed for ${review.employeeName}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Performance Evaluation Review
          </DialogTitle>
          <DialogDescription>
            Staff: <strong>{review.employeeName}</strong> ({review.employeeCode}) • {review.cycleName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="p-3 bg-muted/40 rounded-lg flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Self Evaluation Score:</span>
            <span className="font-mono font-bold text-primary">{review.selfRating ?? 4.2} / 5.0</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="mRate">Manager Rating (1-5)</Label>
              <Input
                id="mRate"
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={managerRating}
                onChange={(e) => setManagerRating(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fRate">Normalized Final Rating</Label>
              <Input
                id="fRate"
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={finalRating}
                onChange={(e) => setFinalRating(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="perfComments">Appraisal Notes & Development Plan</Label>
            <Input
              id="perfComments"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="e.g. Outstanding system architecture delivery, recommended for senior promotion"
              required
            />
          </div>

          <DialogFooter className="pt-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Finalize Appraisal</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
