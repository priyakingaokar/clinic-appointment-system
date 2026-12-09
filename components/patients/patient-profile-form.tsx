'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { updatePatientProfile } from '@/lib/actions/account'

export type PatientProfileValues = {
  full_name: string
  phone: string
  date_of_birth: string
  gender: string
  blood_group: string
  address: string
  medical_notes: string
}

const GENDERS = ['Female', 'Male', 'Other', 'Prefer not to say']
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export function PatientProfileForm({
  initial,
  email,
  patientId,
  onSaved,
}: {
  initial: PatientProfileValues
  email: string
  patientId?: string
  onSaved?: () => void
}) {
  const [v, setV] = useState(initial)
  const [errors, setErrors] = useState<Partial<Record<keyof PatientProfileValues, string>>>({})
  const [pending, startTransition] = useTransition()
  const set = (k: keyof PatientProfileValues) => (val: string) => setV((p) => ({ ...p, [k]: val }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs: typeof errors = {}
    if (v.full_name.trim().length < 3) errs.full_name = 'Enter your full name.'
    if (v.phone && !/^\+?[\d\s-]{10,15}$/.test(v.phone.trim())) errs.phone = 'Enter a valid phone number.'
    if (v.date_of_birth && v.date_of_birth > new Date().toISOString().slice(0, 10)) errs.date_of_birth = 'Date of birth cannot be in the future.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    startTransition(async () => {
      const res = await updatePatientProfile({ ...v, patientId })
      if (res.ok) {
        toast.success(res.message)
        onSaved?.()
      } else toast.error(res.error)
    })
  }

  const err = (k: keyof PatientProfileValues) =>
    errors[k] ? (
      <p id={`${k}-err`} className="text-xs text-destructive">
        {errors[k]}
      </p>
    ) : null

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="pf-name">Full name</Label>
          <Input id="pf-name" value={v.full_name} onChange={(e) => set('full_name')(e.target.value)} aria-invalid={!!errors.full_name} aria-describedby="full_name-err" maxLength={80} className="h-10" />
          {err('full_name')}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pf-email">Email</Label>
          <Input id="pf-email" value={email} disabled className="h-10" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pf-phone">Phone</Label>
          <Input id="pf-phone" type="tel" value={v.phone} onChange={(e) => set('phone')(e.target.value)} aria-invalid={!!errors.phone} aria-describedby="phone-err" placeholder="+91 98765 43210" className="h-10" />
          {err('phone')}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pf-dob">Date of birth</Label>
          <Input id="pf-dob" type="date" value={v.date_of_birth} onChange={(e) => set('date_of_birth')(e.target.value)} aria-invalid={!!errors.date_of_birth} aria-describedby="date_of_birth-err" className="h-10" />
          {err('date_of_birth')}
        </div>
        <div className="flex flex-col gap-2">
          <Label id="pf-gender-label">Gender</Label>
          <Select items={GENDERS.map((g) => ({ value: g, label: g }))} value={v.gender || null} onValueChange={(val) => set('gender')(String(val ?? ''))}>
            <SelectTrigger aria-labelledby="pf-gender-label" className="h-10 w-full">
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              {GENDERS.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label id="pf-blood-label">Blood group</Label>
          <Select items={BLOOD.map((g) => ({ value: g, label: g }))} value={v.blood_group || null} onValueChange={(val) => set('blood_group')(String(val ?? ''))}>
            <SelectTrigger aria-labelledby="pf-blood-label" className="h-10 w-full">
              <SelectValue placeholder="Select blood group" />
            </SelectTrigger>
            <SelectContent>
              {BLOOD.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="pf-address">Address</Label>
        <Input id="pf-address" value={v.address} onChange={(e) => set('address')(e.target.value)} maxLength={300} className="h-10" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="pf-notes">Medical history, allergies & current medication</Label>
        <Textarea id="pf-notes" rows={4} value={v.medical_notes} onChange={(e) => set('medical_notes')(e.target.value)} maxLength={2000} />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending} className="h-10 px-5">
          {pending && <Loader2 className="animate-spin" aria-hidden="true" />} Save changes
        </Button>
      </div>
    </form>
  )
}
