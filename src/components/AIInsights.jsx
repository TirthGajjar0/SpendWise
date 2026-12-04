import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  buildInsightsPayload,
  formatINR,
  generateRuleBasedFallback,
} from '../utils/analytics';

export default function AIInsights({ expenses, selectedYear, selectedMonth }) {
  const payload = useMemo(
    () => buildInsightsPayload(expenses, selectedYear, selectedMonth),
    [expenses, selectedYear, selectedMonth]
  );

  // Fingerprint of the aggregated data so we know if expenses/month changed since last generation
  const currentFingerprint = useMemo(() => JSON.stringify(payload), [payload]);

  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [aiResult, setAiResult] = useState(null);
  const [fallbackResult, setFallbackResult] = useState(null);
  const [errorInfo, setErrorInfo] = useState('');
  const [generatedFingerprint, setGeneratedFingerprint] = useState(null);

  const hasData = payload.transactionCount > 0;
  const isOutdated =
    Boolean(generatedFingerprint) &&
    generatedFingerprint !== currentFingerprint &&
    (aiResult !== null || fallbackResult !== null);

  const handleGenerate = async () => {
    if (!hasData) return;

    setStatus('loading');
    setErrorInfo('');
    setFallbackResult(null);

    try {
      const response = await fetch('/.netlify/functions/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data?.error ||
          `Unable to reach AI insights service (HTTP ${response.status}).`;
        throw new Error(message);
      }

      if (!data || typeof data.summary !== 'string' || !Array.isArray(data.recommendations)) {
        throw new Error('Received an unexpected response format from the AI service.');
      }

      setAiResult({
        summary: data.summary,
        recommendations: data.recommendations.slice(0, 3),
        model: data.model || 'Gemini',
      });
      setGeneratedFingerprint(currentFingerprint);
      setStatus('success');
    } catch (error) {
      setErrorInfo(
        error instanceof Error
          ? error.message
          : 'Failed to generate AI spending insights.'
      );
      setStatus('error');
    }
  };

  const handleShowFallback = () => {
    const fallback = generateRuleBasedFallback(payload);
    if (fallback) {
      setFallbackResult(fallback);
      setGeneratedFingerprint(currentFingerprint);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">AI Spending Insights</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                <ShieldCheck className="h-3 w-3 text-emerald-600" />
                Aggregated stats only
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {hasData
                ? `Ready for ${payload.monthLabel} (${payload.transactionCount} transactions, ${formatINR(payload.totalSpending)})`
                : `Add expenses in ${payload.monthLabel} to unlock personalized Gemini insights.`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={!hasData || status === 'loading'}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>{aiResult ? 'Regenerate AI Insights' : 'Generate AI Insights'}</span>
            </>
          )}
        </button>
      </div>

      {/* Outdated Notice */}
      {isOutdated && (
        <div className="mt-4 flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Expenses or selected month changed since this summary was generated. Regenerate for up-to-date advice.
          </span>
          {hasData && status !== 'loading' && (
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-amber-900 underline underline-offset-2"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Refresh now</span>
            </button>
          )}
        </div>
      )}

      {/* Loading State */}
      {status === 'loading' && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 text-sm text-emerald-800">
          <Loader2 className="h-5 w-5 shrink-0 animate-spin text-emerald-600" />
          <div>
            <p className="font-medium">Generating personalized insights for {payload.monthLabel}...</p>
            <p className="text-xs text-emerald-700/80">
              Sending category totals only — your personal notes stay private in your browser.
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50/70 p-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-red-900">Could not generate AI insights</p>
              <p className="mt-1 text-xs leading-relaxed text-red-700">{errorInfo}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={!hasData}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry AI Insights</span>
                </button>
                {hasData && !fallbackResult && (
                  <button
                    type="button"
                    onClick={handleShowFallback}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    View Rule-Based Summary (Offline)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Generated Result */}
      {status !== 'loading' && aiResult && (
        <div className="mt-4 space-y-4 rounded-xl border border-emerald-200/70 bg-emerald-50/35 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              AI-Generated Spending Summary
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
              Model: {aiResult.model}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">{aiResult.summary}</p>

          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-600 uppercase">
              <Lightbulb className="h-3.5 w-3.5 text-emerald-600" />
              3 Actionable Recommendations
            </h3>
            <ul className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
              {aiResult.recommendations.map((tip, index) => (
                <li
                  key={index}
                  className="rounded-lg border border-slate-200/80 bg-white p-3 text-xs leading-relaxed text-slate-700 shadow-2xs sm:text-sm"
                >
                  <span className="mb-1 inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                    Tip {index + 1}
                  </span>
                  <p>{tip}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Clearly Labelled Rule-Based Fallback */}
      {status !== 'loading' && fallbackResult && (
        <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
              Rule-Based Offline Summary (Not AI-Generated)
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">{fallbackResult.summary}</p>
          <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {fallbackResult.recommendations.map((tip, index) => (
              <li
                key={index}
                className="rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700 sm:text-sm"
              >
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Idle Prompt when no AI result yet */}
      {status === 'idle' && !aiResult && !fallbackResult && (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-5 text-center">
          <p className="text-xs text-slate-600 sm:text-sm">
            {hasData
              ? `Click "Generate AI Insights" to get a Gemini-powered summary and 3 INR saving tips tailored to ${payload.monthLabel}.`
              : `No expenses found for ${payload.monthLabel}. Add an expense or switch months to analyze your spending.`}
          </p>
        </div>
      )}
    </section>
  );
}
