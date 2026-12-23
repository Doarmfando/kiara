// Formulario de cliente: nombre, teléfono y notas. Sirve para nuevo y para editar (SPEC-17).
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import type { Customer } from '@/entities/customer'
import { ApiError, errorMessage } from '@/shared/api'
import { t } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import { FormField, fieldA11y } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Textarea } from '@/shared/ui/textarea'
import { useCreateCustomer, useUpdateCustomer, type CustomerInput } from '../api/mutations'

const schema = z.object({
  full_name: z.string().trim().min(2, t.customer.nameRequired).max(80),
  // Se aceptan espacios o guiones al escribir; la API guarda solo los dígitos.
  phone: z.string().transform((value) => value.replace(/[\s-]/g, '')).pipe(z.string().regex(/^\d{9}$/, t.customer.phoneInvalid)),
  notes: z.string().max(500),
})

type Values = z.input<typeof schema>

type FormProps = {
  defaults: Values
  pending: boolean
  onSave: (values: CustomerInput, onPhoneTaken: (message: string) => void) => void
}

function CustomerFields({ defaults, pending, onSave }: FormProps) {
  const form = useForm<Values, unknown, CustomerInput>({ resolver: zodResolver(schema), values: defaults })
  const { errors } = form.formState

  const submit = form.handleSubmit((values) =>
    onSave(values, (message) => form.setError('phone', { message })),
  )

  return (
    <form onSubmit={submit} noValidate className="field-section flex max-w-xl flex-col gap-4">
      <FormField id="customer-name" label={t.customer.fullName} error={errors.full_name?.message}>
        <Input {...fieldA11y('customer-name', errors.full_name?.message)} autoComplete="off" className="h-11 md:h-8" {...form.register('full_name')} />
      </FormField>
      <FormField id="customer-phone" label={t.customer.phone} error={errors.phone?.message}>
        <Input
          {...fieldA11y('customer-phone', errors.phone?.message)}
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          className="h-11 md:h-8 sm:max-w-56"
          {...form.register('phone')}
        />
      </FormField>
      <FormField id="customer-notes" label={t.customer.notes} error={errors.notes?.message}>
        <Textarea {...fieldA11y('customer-notes', errors.notes?.message)} rows={2} maxLength={500} {...form.register('notes')} />
      </FormField>
      <Button type="submit" className="h-11 md:h-8 md:self-start" disabled={pending}>
        {pending ? t.customer.saving : t.customer.save}
      </Button>
    </form>
  )
}

function phoneTakenOr(error: unknown, onPhoneTaken: (message: string) => void) {
  if (error instanceof ApiError && error.code === 'PHONE_TAKEN') onPhoneTaken(errorMessage(error))
  else toast.error(errorMessage(error))
}

export function CustomerCreateForm({ onSaved }: { onSaved: () => void }) {
  const create = useCreateCustomer()
  return (
    <CustomerFields
      defaults={{ full_name: '', phone: '', notes: '' }}
      pending={create.isPending}
      onSave={(values, onPhoneTaken) =>
        create.mutate(values, {
          onSuccess: () => {
            toast.success(t.customer.created)
            onSaved()
          },
          onError: (error) => phoneTakenOr(error, onPhoneTaken),
        })
      }
    />
  )
}

export function CustomerEditForm({ customer }: { customer: Customer }) {
  const update = useUpdateCustomer(customer.id)
  return (
    <CustomerFields
      defaults={{ full_name: customer.full_name, phone: customer.phone, notes: customer.notes ?? '' }}
      pending={update.isPending}
      onSave={(values, onPhoneTaken) =>
        update.mutate(values, {
          onSuccess: () => toast.success(t.customer.updated),
          onError: (error) => phoneTakenOr(error, onPhoneTaken),
        })
      }
    />
  )
}
