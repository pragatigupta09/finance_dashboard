import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

type Role = 'viewer' | 'admin'
type TransactionType = 'income' | 'expense'

type Transaction = {
  id: number
  date: string
  description: string
  category: string
  type: TransactionType
  amount: number
}

const initialTransactions: Transaction[] = [
  { id: 1, date: '2026-01-05', description: 'Salary', category: 'Salary', type: 'income', amount: 4200 },
  { id: 2, date: '2026-01-08', description: 'Groceries', category: 'Food', type: 'expense', amount: 180 },
  { id: 3, date: '2026-01-14', description: 'Freelance Design', category: 'Freelance', type: 'income', amount: 950 },
  { id: 4, date: '2026-01-18', description: 'Electricity Bill', category: 'Utilities', type: 'expense', amount: 90 },
  { id: 5, date: '2026-02-02', description: 'Salary', category: 'Salary', type: 'income', amount: 4200 },
  { id: 6, date: '2026-02-06', description: 'Movie Night', category: 'Entertainment', type: 'expense', amount: 55 },
  { id: 7, date: '2026-02-11', description: 'Restaurant', category: 'Food', type: 'expense', amount: 120 },
  { id: 8, date: '2026-02-22', description: 'Internet', category: 'Utilities', type: 'expense', amount: 65 },
  { id: 9, date: '2026-03-03', description: 'Salary', category: 'Salary', type: 'income', amount: 4200 },
  { id: 10, date: '2026-03-07', description: 'Gym Membership', category: 'Health', type: 'expense', amount: 60 },
  { id: 11, date: '2026-03-13', description: 'Laptop Repair', category: 'Tech', type: 'expense', amount: 240 },
  { id: 12, date: '2026-03-20', description: 'Bonus', category: 'Salary', type: 'income', amount: 600 },
]

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pieColors = ['#3b82f6', '#14b8a6', '#f97316', '#8b5cf6', '#f43f5e', '#eab308']

const currency = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)

const toDate = (value: string) => new Date(`${value}T00:00:00`)

const getMonthKey = (date: string) => {
  const d = toDate(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function App() {
  const [role, setRole] = useState<Role>('viewer')
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all')
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc')
  const [form, setForm] = useState<Omit<Transaction, 'id'>>({
    date: '2026-04-01',
    description: '',
    category: 'Other',
    type: 'expense',
    amount: 0,
  })

  const summary = useMemo(() => {
    const income = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
    const expenses = transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
    return { income, expenses, balance: income - expenses }
  }, [transactions])

  const monthlyTrend = useMemo(() => {
    const monthlyMap = new Map<string, { month: string; income: number; expenses: number; balance: number }>()
    const sortedByDate = [...transactions].sort((a, b) => toDate(a.date).getTime() - toDate(b.date).getTime())

    sortedByDate.forEach((tx) => {
      const key = getMonthKey(tx.date)
      if (!monthlyMap.has(key)) {
        const d = toDate(tx.date)
        monthlyMap.set(key, { month: `${monthNames[d.getMonth()]} ${d.getFullYear()}`, income: 0, expenses: 0, balance: 0 })
      }
      const month = monthlyMap.get(key)!
      if (tx.type === 'income') {
        month.income += tx.amount
      } else {
        month.expenses += tx.amount
      }
      month.balance = month.income - month.expenses
    })

    return Array.from(monthlyMap.values())
  }, [transactions])

  const categoryBreakdown = useMemo(() => {
    const expenseOnly = transactions.filter((t) => t.type === 'expense')
    const map = new Map<string, number>()
    expenseOnly.forEach((tx) => {
      map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount)
    })
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [transactions])

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = [...transactions]
    if (typeFilter !== 'all') {
      list = list.filter((tx) => tx.type === typeFilter)
    }
    if (q) {
      list = list.filter((tx) =>
        [tx.description, tx.category, tx.date, tx.type].some((field) => field.toLowerCase().includes(q)),
      )
    }

    list.sort((a, b) => {
      if (sortBy === 'date-desc') return toDate(b.date).getTime() - toDate(a.date).getTime()
      if (sortBy === 'date-asc') return toDate(a.date).getTime() - toDate(b.date).getTime()
      if (sortBy === 'amount-desc') return b.amount - a.amount
      return a.amount - b.amount
    })
    return list
  }, [transactions, search, typeFilter, sortBy])

  const insights = useMemo(() => {
    const topCategory = categoryBreakdown[0]?.name ?? 'N/A'
    const topCategorySpend = categoryBreakdown[0]?.value ?? 0
    const latestMonth = monthlyTrend[monthlyTrend.length - 1]
    const previousMonth = monthlyTrend[monthlyTrend.length - 2]

    let monthlyChange = 'Not enough monthly data yet'
    if (latestMonth && previousMonth) {
      const diff = latestMonth.expenses - previousMonth.expenses
      monthlyChange = diff > 0 ? `Spending increased by ${currency(diff)} vs last month` : `Spending decreased by ${currency(Math.abs(diff))} vs last month`
    }

    return {
      topCategory,
      topCategorySpend,
      monthlyChange,
      note: summary.balance >= 0 ? 'You are cash-flow positive this period.' : 'Your expenses are currently above income.',
    }
  }, [categoryBreakdown, monthlyTrend, summary.balance])

  const addTransaction = (event: React.FormEvent) => {
    event.preventDefault()
    if (role !== 'admin') return
    if (!form.description.trim() || !form.category.trim() || !form.date || form.amount <= 0) return

    setTransactions((prev) => [{ id: Date.now(), ...form, description: form.description.trim(), category: form.category.trim() }, ...prev])
    setForm((prev) => ({ ...prev, description: '', amount: 0 }))
  }

  return (
    <div className="app">
      <header className="topbar card">
        <div>
          <h1>Finance Dashboard</h1>
          <p>Track your balance, trends, and transaction activity.</p>
        </div>
        <label className="role-switch">
          Role
          <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </label>
      </header>

      <section className="summary-grid">
        <article className="card metric">
          <span>Total Balance</span>
          <strong>{currency(summary.balance)}</strong>
        </article>
        <article className="card metric">
          <span>Total Income</span>
          <strong className="positive">{currency(summary.income)}</strong>
        </article>
        <article className="card metric">
          <span>Total Expenses</span>
          <strong className="negative">{currency(summary.expenses)}</strong>
        </article>
      </section>

      <section className="charts-grid">
        <article className="card chart-card">
          <h2>Balance Trend by Month</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => currency(Number(value ?? 0))} />
              <Legend />
              <Line type="monotone" dataKey="balance" stroke="#2563eb" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="card chart-card">
          <h2>Spending Breakdown</h2>
          {categoryBreakdown.length === 0 ? (
            <p className="empty-state">No expense data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={categoryBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                  {categoryBreakdown.map((_, idx) => (
                    <Cell key={`slice-${idx}`} fill={pieColors[idx % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => currency(Number(value ?? 0))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </article>

        <article className="card chart-card full-span">
          <h2>Income vs Expenses</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => currency(Number(value ?? 0))} />
              <Legend />
              <Bar dataKey="income" fill="#14b8a6" />
              <Bar dataKey="expenses" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </article>
      </section>

      <section className="transactions card">
        <div className="transactions-header">
          <h2>Transactions</h2>
          <div className="controls">
            <input
              placeholder="Search by date, category, type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}>
              <option value="all">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          {filteredTransactions.length === 0 ? (
            <p className="empty-state">No transactions match your current filters.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.date}</td>
                    <td>{tx.description}</td>
                    <td>{tx.category}</td>
                    <td>
                      <span className={`pill ${tx.type}`}>{tx.type}</span>
                    </td>
                    <td className={tx.type === 'income' ? 'positive' : 'negative'}>
                      {tx.type === 'income' ? '+' : '-'}
                      {currency(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section className="bottom-grid">
        <article className="card insights">
          <h2>Insights</h2>
          <ul>
            <li>Highest spending category: {insights.topCategory} ({currency(insights.topCategorySpend)})</li>
            <li>{insights.monthlyChange}</li>
            <li>{insights.note}</li>
          </ul>
        </article>

        <article className="card add-form">
          <h2>Admin Actions</h2>
          {role === 'viewer' ? (
            <p className="empty-state">Switch to Admin to add transactions.</p>
          ) : (
            <form onSubmit={addTransaction}>
              <label>
                Date
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                  required
                />
              </label>
              <label>
                Description
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Payment details"
                  required
                />
              </label>
              <label>
                Category
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  required
                />
              </label>
              <label>
                Type
                <select
                  value={form.type}
                  onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as TransactionType }))}
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </label>
              <label>
                Amount
                <input
                  type="number"
                  min={1}
                  value={form.amount || ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, amount: Number(e.target.value) }))}
                  required
                />
              </label>
              <button type="submit">Add transaction</button>
            </form>
          )}
        </article>
      </section>
    </div>
  )
}
