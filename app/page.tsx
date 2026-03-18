import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center" style={{ background: '#FBF7F2' }}>
      <div className="max-w-md w-full px-6 text-center">
        <h1 className="font-serif text-4xl mb-4" style={{ color: '#1C1917' }}>
          Your 3-Day Meal Plan
        </h1>
        <p className="text-base mb-8" style={{ color: '#78716C' }}>
          Answer a few questions about your diet and goals to get a personalised nutrition plan.
        </p>
        <Link
          href="/questionnaire"
          className="inline-block w-full py-4 rounded-xl font-sans font-semibold text-sm uppercase tracking-widest text-white"
          style={{ background: '#D97706', letterSpacing: '0.08em' }}
        >
          Get Started
        </Link>
      </div>
    </main>
  )
}
