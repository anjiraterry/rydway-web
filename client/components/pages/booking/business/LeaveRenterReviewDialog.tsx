"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import RatingStars from "@/components/pages/review/RatingStars";
import { useSubmitBookingReviews } from "@/hooks/useReviews";
import { toast } from "sonner";
import { Loader2, User } from "lucide-react";

interface LeaveRenterReviewDialogProps {
  bookingId: string;
  renterName: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function LeaveRenterReviewDialog({
  bookingId,
  renterName,
  isOpen,
  onClose,
  onSuccess,
}: LeaveRenterReviewDialogProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const { submitRenterReview, isSubmittingRenter } = useSubmitBookingReviews();

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Please provide a rating for the renter");
      return;
    }

    try {
      await submitRenterReview({
        bookingId,
        renterRating: rating,
        renterComment: comment.trim() || undefined,
      });

      toast.success("Thank you! Your review for the renter has been submitted.");
      onSuccess?.();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit review. You might have already reviewed this renter for this booking.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmittingRenter && onClose()}>
      <DialogContent className="sm:max-w-[450px] rounded-3xl font-secondary">
        <DialogHeader>
          <DialogTitle className="font-primary text-xl flex items-center gap-2">
            Rate Renter
          </DialogTitle>
          <DialogDescription>
            Share feedback about how this renter handled your vehicle.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl">
            <div className="p-2 bg-primary/10 rounded-xl text-primary">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm font-primary">{renterName}</h4>
              <p className="text-xs text-muted-foreground">Rate cleanliness, punctuality, and rule adherence</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Renter Rating</label>
            <RatingStars value={rating} onChange={setRating} size="lg" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Comments (Optional)</label>
            <Textarea
              placeholder="Was the renter polite? Did they return the car on time and in good condition?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="rounded-xl resize-none text-sm"
            />
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmittingRenter} className="rounded-xl text-xs font-primary">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={rating === 0 || isSubmittingRenter} className="rounded-xl text-xs font-primary bg-primary text-white">
            {isSubmittingRenter ? (
              <>
                <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Review"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
