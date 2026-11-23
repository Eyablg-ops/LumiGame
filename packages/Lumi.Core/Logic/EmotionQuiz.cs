using Lumi.Core.Models;

namespace Lumi.Core.Logic;

/// <summary>
/// Règles du mini-jeu « Les émotions ».
/// Une mauvaise réponse ne fait rien perdre : l'enfant peut réessayer.
/// </summary>
public class EmotionQuiz
{
    private readonly IReadOnlyList<EmotionQuestion> _questions;
    private int _index;

    public EmotionQuiz(IReadOnlyList<EmotionQuestion> questions)
    {
        if (questions.Count == 0)
        {
            throw new ArgumentException("Il faut au moins une question.", nameof(questions));
        }
        _questions = questions;
    }

    public int QuestionNumber => _index + 1;
    public int QuestionCount => _questions.Count;
    public bool IsFinished => _index >= _questions.Count;
    public bool CurrentAnswered { get; private set; }
    public int GoodAnswers { get; private set; }

    public EmotionQuestion Current => IsFinished
        ? throw new InvalidOperationException("Le quiz est terminé.")
        : _questions[_index];

    /// <summary>Renvoie true si la réponse est la bonne.</summary>
    public bool Answer(Emotion choice)
    {
        if (IsFinished || CurrentAnswered)
        {
            return false;
        }

        if (choice != Current.Answer)
        {
            return false;
        }

        CurrentAnswered = true;
        GoodAnswers++;
        return true;
    }

    /// <summary>Passe à la question suivante (seulement après une bonne réponse).</summary>
    public void Next()
    {
        if (!CurrentAnswered)
        {
            return;
        }
        _index++;
        CurrentAnswered = false;
    }
}
