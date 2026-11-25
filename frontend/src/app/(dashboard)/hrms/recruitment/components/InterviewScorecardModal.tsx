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
import { JobApplicationItem } from '@/types/modules.types';
import { Star, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface InterviewScorecardModalProps {
  application: JobApplicationItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveScorecard: (appId: string, rating: number, notes: string) => void;
}

export function InterviewScorecardModal({
  application,
  open,
  onOpenChange,
  onSaveScorecard,
}: InterviewScorecardModalProps) {
  const [technicalRating, setTechnicalRating] = React.useState('4');
  const [cultureRating, setCultureRating] = React.useState('5');
  const [recommendation, setRecommendation] = React.useState('STRONG_HIRE');
  const [feedback, setFeedback] = React.useState('');

  if (!application) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const average = (Number(technicalRating) + Number(cultureRating)) / 2;
    onSaveScorecard(
      application.id,
      average,
      `[${recommendation}] Tech: ${technicalRating}/5, Culture: ${cultureRating}/5. ${feedback}`,
    );
    toast.success('Interview evaluation scorecard recorded');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
            Interview Evaluation Scorecard
          </DialogTitle>
          <DialogDescription>
            Candidate: <strong>{application.candidateName}</strong> • {application.jobTitle}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="techRate">Technical Competency</Label>
              <Select value={technicalRating} onValueChange={setTechnicalRating}>
                <SelectTrigger id="techRate">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 - Exceptional</SelectItem>
                  <SelectItem value="4">4 - Strong</SelectItem>
                  <SelectItem value="3">3 - Acceptable</SelectItem>
                  <SelectItem value="2">2 - Needs Work</SelectItem>
                  <SelectItem value="1">1 - Incompetent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cultRate">Culture & Comms</Label>
              <Select value={cultureRating} onValueChange={setCultureRating}>
                <SelectTrigger id="cultRate">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 - Culture Champion</SelectItem>
                  <SelectItem value="4">4 - Good Fit</SelectItem>
                  <SelectItem value="3">3 - Neutral</SelectItem>
                  <SelectItem value="2">2 - Red Flags</SelectItem>
                  <SelectItem value="1">1 - Toxic</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="recom">Final Hiring Recommendation</Label>
            <Select value={recommendation} onValueChange={setRecommendation}>
              <SelectTrigger id="recom">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="STRONG_HIRE">Strong Hire (Top 5%)</SelectItem>
                <SelectItem value="HIRE">Hire</SelectItem>
                <SelectItem value="HOLD">Hold / Waitlist</SelectItem>
                <SelectItem value="REJECT">Reject</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="feedb">Interviewer Feedback & Observations</Label>
            <Input
              id="feedb"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="e.g. Demonstrated strong domain mastery in distributed systems..."
              required
            />
          </div>

          <DialogFooter className="pt-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Submit Scorecard</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
