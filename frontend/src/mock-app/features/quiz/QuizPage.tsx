import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';

import { QUIZ_QUESTIONS } from '../../mocks/quiz';
import { toSearchParams } from '../home/HomePage';

export function QuizPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  // question id -> selected option ids
  const [answers, setAnswers] = useState<Record<string, string[]>>({});

  const question = QUIZ_QUESTIONS[step];
  const selected = answers[question.id] ?? [];
  const isLast = step === QUIZ_QUESTIONS.length - 1;

  const choose = (optionId: string) => {
    if (question.multiSelect) {
      setAnswers((a) => ({
        ...a,
        [question.id]: selected.includes(optionId)
          ? selected.filter((x) => x !== optionId)
          : [...selected, optionId],
      }));
    } else {
      const next = { ...answers, [question.id]: [optionId] };
      setAnswers(next);
      if (!isLast) {
        setStep(step + 1);
      } else {
        finish(next);
      }
    }
  };

  const finish = (finalAnswers: Record<string, string[]>) => {
    // Collect every filter tag mapped from the chosen options.
    const tagIds = new Set<string>();
    for (const q of QUIZ_QUESTIONS) {
      for (const optId of finalAnswers[q.id] ?? []) {
        const opt = q.options.find((o) => o.id === optId);
        opt?.filterTagIds?.forEach((t) => tagIds.add(t));
      }
    }
    navigate({ pathname: '/search', search: `?${toSearchParams({ tagIds: [...tagIds] })}` });
  };

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '36rem' }}>
      <div className="is-flex is-align-items-center mb-4" style={{ gap: '0.5rem' }}>
        <button
          className="button is-small is-rounded"
          onClick={() => (step === 0 ? navigate(-1) : setStep(step - 1))}
          aria-label="Back"
        >
          <ArrowLeft size={16} />
        </button>
        <progress
          className="progress is-primary is-small mb-0"
          value={step + 1}
          max={QUIZ_QUESTIONS.length}
        />
        <span className="is-size-7 has-text-grey" style={{ whiteSpace: 'nowrap' }}>
          {step + 1} / {QUIZ_QUESTIONS.length}
        </span>
      </div>

      <h1 className="title is-4">{question.question}</h1>
      {question.hint && <p className="is-size-7 has-text-grey mb-4">{question.hint}</p>}
      {question.multiSelect && (
        <p className="is-size-7 has-text-grey mb-4">Select all that apply.</p>
      )}

      <div className="is-flex is-flex-direction-column" style={{ gap: '0.5rem' }}>
        {question.options.map((opt) => (
          <button
            key={opt.id}
            className={`button quiz-option ${selected.includes(opt.id) ? 'is-primary' : ''}`}
            onClick={() => choose(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {question.multiSelect && (
        <button
          className="button is-primary is-fullwidth mt-5"
          disabled={selected.length === 0}
          onClick={() => (isLast ? finish(answers) : setStep(step + 1))}
        >
          {isLast ? 'See my matches' : 'Next'}
        </button>
      )}
      {!question.multiSelect && isLast && (
        <p className="is-size-7 has-text-grey mt-4 has-text-centered">
          Picking an option finishes the quiz.
        </p>
      )}
    </div>
  );
}
