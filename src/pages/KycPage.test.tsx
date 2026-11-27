import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import * as api from '../lib/api'
import { KycPage } from './KycPage'

vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: null }) }))
vi.mock('../components/marketplace/SellerOnboardingLayout', () => ({
  SellerOnboardingLayout: ({ children }: { children: ReactNode }) => <main>{children}</main>,
}))

it('shows the reviewer note and sends only the requested document number, then shows pending review', async () => {
  const get = vi.spyOn(api, 'apiGet').mockResolvedValue({
    kyc: {
      status: 'rejected',
      submissionCount: 3,
      correctionRequest: { fields: ['idNo'], note: 'Copy the number as printed on your card.' },
    },
  })
  const put = vi.spyOn(api, 'apiPut')
    .mockRejectedValueOnce(new Error('Try again later'))
    .mockResolvedValueOnce({ kyc: { status: 'pending', submissionCount: 4 } })
  const user = userEvent.setup()

  try {
    render(<KycPage />)
    expect(await screen.findByText('Copy the number as printed on your card.')).toBeVisible()
    expect(screen.queryByLabelText('Date of birth')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Selfie')).not.toBeInTheDocument()
    const number = screen.getByRole('textbox', { name: /id number/i })
    await user.type(number, 'GHA-TEST')
    await user.click(screen.getByRole('button', { name: 'Review details' }))
    expect(screen.getByText('Step 2 of 2')).toBeVisible()
    expect(screen.getByText('GHA-TEST')).toBeVisible()
    expect(put).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Edit identity details' }))
    expect(number).toBeVisible()
    expect(number).toHaveValue('GHA-TEST')
    await user.click(screen.getByRole('button', { name: 'Review details' }))
    await user.click(screen.getByRole('button', { name: 'Submit corrections' }))
    expect(await screen.findByText('Try again later')).toBeVisible()
    expect(number).toHaveValue('GHA-TEST')
    await user.click(screen.getByRole('button', { name: 'Submit corrections' }))
    expect(await screen.findByText(/we.re reviewing your documents/i)).toBeVisible()
    const [path, data] = put.mock.calls[1]
    expect(path).toBe('/kyc/corrections')
    expect([...((data as FormData).entries())]).toEqual([['idNo', 'GHA-TEST'], ['submissionCount', '3']])
  } finally {
    get.mockRestore()
    put.mockRestore()
  }
})

it('matches the full KYC step order when replacing a document and selfie', async () => {
  const get = vi.spyOn(api, 'apiGet').mockResolvedValue({
    kyc: {
      status: 'rejected',
      idType: 'Ghana Card',
      correctionRequest: { fields: ['idDocument', 'selfie'] },
    },
  })
  const user = userEvent.setup()

  try {
    render(<KycPage />)
    expect(await screen.findByText('Step 1 of 4')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Selfie, upcoming step' })).toBeDisabled()
    await user.click(screen.getByRole('combobox', { name: /id type/i }))
    await user.click(screen.getByRole('option', { name: 'Passport' }))
    await user.type(screen.getByRole('textbox', { name: /id number/i }), 'TEST-123')
    await user.click(screen.getByRole('button', { name: 'Continue to photos' }))
    expect(screen.getByText('Step 2 of 4')).toBeVisible()
    expect(screen.getByLabelText('Photo page')).toBeVisible()
    expect(screen.queryByLabelText('Back of ID')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continue to selfie' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Upload a new image for photo page.')
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByRole('textbox', { name: /id number/i })).toHaveValue('TEST-123')
  } finally {
    get.mockRestore()
  }
})
