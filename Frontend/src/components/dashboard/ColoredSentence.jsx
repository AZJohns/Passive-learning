import { splitSentence, PART_COLORS } from '../../utils/splitSentence';

/**
 * Pinta la frase con un color por parte:
 *   sujeto · verbo conjugado · resto de la frase.
 */
export default function ColoredSentence({ lesson }) {
    return splitSentence(lesson).map((segment, index) => (
        <span key={index}>
            {index > 0 && !segment.attach ? ' ' : ''}
            <span className={segment.part ? PART_COLORS[segment.part] : undefined}>
                {segment.text}
            </span>
        </span>
    ));
}
