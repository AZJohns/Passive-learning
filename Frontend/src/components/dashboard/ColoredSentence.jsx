/**
 * Pinta la frase con un color por parte:
 *   sujeto (subject) · verbo conjugado (conjugation) · resto de la frase.
 *
 * Si el sujeto o el verbo no aparecen tal cual en la frase, se pinta lo
 * que se pueda y el resto en el color normal del texto.
 */
export default function ColoredSentence({ lesson }) {
    const sentence = String(lesson?.sentence ?? '');
    const subject = String(lesson?.subject ?? '');
    const conjugation = String(lesson?.conjugation ?? '');

    const lower = sentence.toLowerCase();
    const subjectStart = subject ? lower.indexOf(subject.toLowerCase()) : -1;
    const subjectEnd = subjectStart === -1 ? 0 : subjectStart + subject.length;
    const verbStart = conjugation
        ? lower.indexOf(conjugation.toLowerCase(), subjectEnd)
        : -1;

    if (verbStart === -1) {
        return <>{sentence}</>;
    }

    const verbEnd = verbStart + conjugation.length;

    return (
        <>
            {subjectStart === -1 ? (
                sentence.slice(0, verbStart)
            ) : (
                <>
                    {sentence.slice(0, subjectStart)}
                    <span className="text-subject">{sentence.slice(subjectStart, subjectEnd)}</span>
                    {sentence.slice(subjectEnd, verbStart)}
                </>
            )}
            <span className="text-conjugation">{sentence.slice(verbStart, verbEnd)}</span>
            <span className="text-verb">{sentence.slice(verbEnd)}</span>
        </>
    );
}
