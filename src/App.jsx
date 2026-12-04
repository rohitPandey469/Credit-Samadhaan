import { useState } from 'react'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

function getErrors(amount, interestRate, tenure) {
  const errors = {}
  const loanAmount = Number(amount)
  const annualRate = Number(interestRate)
  const years = Number(tenure)

  if (!amount || !Number.isFinite(loanAmount) || loanAmount <= 0) {
    errors.amount = 'Enter a loan amount greater than 0.'
  }

  if (
    interestRate === '' ||
    !Number.isFinite(annualRate) ||
    annualRate < 0 ||
    annualRate > 100
  ) {
    errors.interestRate = 'Enter a rate between 0% and 100%.'
  }

  if (!tenure || !Number.isFinite(years) || years < 1 || years > 30) {
    errors.tenure = 'Choose a tenure between 1 and 30 years.'
  }

  return errors
}

function calculateEmi(amount, interestRate, tenure) {
  const principal = Number(amount)
  const monthlyRate = Number(interestRate) / 12 / 100
  const months = Number(tenure) * 12

  if (monthlyRate === 0) {
    return principal / months
  }

  const rateFactor = (1 + monthlyRate) ** months
  return (principal * monthlyRate * rateFactor) / (rateFactor - 1)
}

function NumberField({ id, label, value, onChange, error, ...inputProps }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      {error && (
        <p className="error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

export default function App() {
  const [amount, setAmount] = useState('500000')
  const [interestRate, setInterestRate] = useState('8.5')
  const [tenure, setTenure] = useState('5')

  const errors = getErrors(amount, interestRate, tenure)
  const isValid = Object.keys(errors).length === 0
  const emi = isValid ? calculateEmi(amount, interestRate, tenure) : 0
  const totalInterest = isValid ? emi * Number(tenure) * 12 - Number(amount) : 0

  return (
    <main className="calculator">
      <header className="page-header">
        <h1>Loan EMI Calculator</h1>
      </header>

      <section className="calculator-card" aria-label="Loan EMI calculator">
        <div className="form-section">
          <h2>Loan details</h2>
          <div className="fields">
            <NumberField
              id="amount"
              label="Loan amount"
              value={amount}
              onChange={setAmount}
              error={errors.amount}
              min="1"
              step="1000"
              inputMode="decimal"
              placeholder="e.g. 500000"
            />
            <NumberField
              id="interest-rate"
              label="Annual interest rate"
              value={interestRate}
              onChange={setInterestRate}
              error={errors.interestRate}
              min="0"
              max="100"
              step="0.1"
              inputMode="decimal"
              placeholder="e.g. 8.5"
            />
            <NumberField
              id="tenure"
              label="Tenure (years)"
              value={tenure}
              onChange={setTenure}
              error={errors.tenure}
              min="1"
              max="30"
              step="1"
              inputMode="numeric"
              placeholder="e.g. 5"
            />
          </div>
        </div>

        <div className="results" aria-live="polite">
          <div className="result-primary">
            <p className="result-label">Monthly EMI</p>
            <p className="emi-value">{isValid ? currency.format(emi) : '—'}</p>
          </div>
          <div className="result-secondary">
            <span>Total interest</span>
            <strong>{isValid ? currency.format(totalInterest) : '—'}</strong>
          </div>
          {!isValid && (
            <p className="result-note">Fix the highlighted fields to see your estimate.</p>
          )}
        </div>
      </section>
    </main>
  )
}
