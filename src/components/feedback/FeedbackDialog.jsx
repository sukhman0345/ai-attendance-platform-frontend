import { useEffect, useRef } from 'react'
import { FormAlert } from '@/components/common/FormAlert'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input, Textarea } from '@/components/ui/input'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { useForm } from '@/hooks/useForm'
import { cn } from '@/lib/utils'
import { feedbackService } from '@/services/feedbackService'
import { CATEGORIES } from './labels'

const EMPTY = { category: '', title: '', description: '' }

export function FeedbackDialog({ open, onOpenChange, page, pageTitle }) {
  const { name } = useSession()
  const toast = useToast()
  const form = useForm(EMPTY)
  const sending = useRef(false)
  const { values, errors } = form
  const ready = values.category && values.title.trim().length >= 3 && values.description.trim().length >= 10

  useEffect(() => {
    if (open) form.setErrors({})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const onSubmit = async (e) => {
    e.preventDefault()
    if (sending.current) return
    sending.current = true
    await form.submit(async (v) => {
      const saved = await feedbackService.submit({ ...v, page })
      // Only reached once the server has stored it.
      toast.success('Thank you for your feedback', `Saved as ${saved.feedback_id}. An administrator will review it.`)
      form.setValues(EMPTY)
      onOpenChange(false)
    })
    sending.current = false
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogHeader>
            <DialogTitle>Send feedback</DialogTitle>
            <DialogDescription>Report a problem or tell us what would make this better.</DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <FormAlert message={form.formError} />
            <div role="radiogroup" aria-label="Category" className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(({ value, label, icon: Icon }) => (
                <label
                  key={value}
                  className={cn(
                    'flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border px-2 py-3 text-center text-[13px] font-medium transition-colors hover:border-primary-muted has-focus-visible:ring-3 has-focus-visible:ring-primary/15',
                    values.category === value && 'border-primary bg-primary-soft/60 text-primary',
                  )}
                >
                  <input type="radio" name="category" className="sr-only" checked={values.category === value} onChange={() => form.setValue('category', value)} />
                  <Icon className="size-[18px]" />
                  {label}
                </label>
              ))}
            </div>
            <FormField label="Title" required error={errors.title}>
              {(p) => <Input maxLength={120} placeholder="In a few words" {...p} {...form.field('title')} />}
            </FormField>
            <FormField
              label="Description"
              required
              error={errors.description}
              hint={values.category === 'bug' ? 'What did you do, what happened, and what did you expect?' : 'At least 10 characters'}
            >
              {(p) => <Textarea rows={5} maxLength={4000} {...p} {...form.field('description')} />}
            </FormField>
            <p className="text-xs text-muted-foreground">
              Sent as {name} from the {pageTitle || 'current'} page.
            </p>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting || !ready}>
              {form.submitting ? 'Sending…' : 'Send feedback'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
