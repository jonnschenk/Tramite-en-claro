import { useLayoutEffect, useRef } from 'react';
import { MAX_LENGTH } from '../api/ask.js';

// plaintext-only quita el formato al pegar. Los navegadores que no lo conocen usan el modo normal.
function supportsPlainText() {
  try {
    document.createElement('div').contentEditable = 'plaintext-only';
    return true;
  } catch {
    return false;
  }
}
const EDITABLE = supportsPlainText() ? 'plaintext-only' : 'true';

// innerText conserva los saltos de línea; un campo vacío puede devolver uno solo.
function readText(field) {
  const text = field.innerText.replace(/\u00a0/g, ' ');
  return text === '\n' ? '' : text;
}

function QuestionForm({ value, onChange, onSubmit, isLoading, error }) {
  const fieldRef = useRef(null);
  const length = value.trim().length;
  const isOver = length > MAX_LENGTH;
  // El contador solo aparece cerca del límite: con preguntas normales es ruido.
  const showCounter = length >= MAX_LENGTH * 0.8;

  // Solo se escribe en el campo cuando el texto cambia desde fuera (una sugerencia, volver al inicio):
  // reescribirlo mientras la persona teclea movería el cursor.
  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (readText(field) !== value) field.textContent = value;
  }, [value]);

  function handleSubmit(event) {
    event.preventDefault();
    const ok = onSubmit();
    if (ok) fieldRef.current.blur(); // baja el teclado para dejar ver la respuesta
    else fieldRef.current.focus();
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.closest('form').requestSubmit();
    }
  }

  const describedBy = ['question-hint', showCounter && 'question-counter', error && 'question-error']
    .filter(Boolean)
    .join(' ');

  return (
    <form className="question-form" onSubmit={handleSubmit} noValidate>
      <div className={`question-form__field${error || isOver ? ' question-form__field--invalid' : ''}`}>
        {/* Un div editable y no un textarea: Safari y Chrome ofrecen datos de contacto (nombre, fecha de
            nacimiento) en los campos de formulario, aunque lleven autocomplete="off". */}
        <div
          ref={fieldRef}
          id="question"
          className="question-form__input"
          role="textbox"
          aria-multiline="true"
          aria-label="Escribe tu duda"
          aria-placeholder="Escribe tu duda sobre el acta…"
          data-empty={value === '' ? '' : undefined}
          contentEditable={isLoading ? 'false' : EDITABLE}
          tabIndex={isLoading ? -1 : 0}
          onInput={(event) => onChange(readText(event.currentTarget))}
          onKeyDown={handleKeyDown}
          enterKeyHint="search"
          autoCorrect="off"
          spellCheck={false}
          writingsuggestions="false"
          aria-disabled={isLoading}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
        />

        <button
          className="question-form__submit"
          type="submit"
          disabled={isLoading}
          aria-label={isLoading ? 'Buscando…' : 'Preguntar'}
        >
          {isLoading ? (
            <span className="question-form__spinner" aria-hidden="true" />
          ) : (
            <svg className="question-form__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      <div className="question-form__meta">
        <p className="question-form__hint" id="question-hint">
          No escribas datos personales como tu CURP.
        </p>
        {showCounter && (
          <p className={`question-form__counter${isOver ? ' question-form__counter--over' : ''}`} id="question-counter">
            {length}/{MAX_LENGTH}
            <span className="visually-hidden"> caracteres</span>
          </p>
        )}
      </div>

      {error && (
        <p className="question-form__error" id="question-error" role="alert">
          <svg className="question-form__error-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 7v6M12 16.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {error}
        </p>
      )}
    </form>
  );
}

export default QuestionForm;