using Lumi.Core.Logic;
using Lumi.Core.Models;
using Xunit;

namespace Lumi.Core.Tests;

public class EmotionQuizTests
{
    private static EmotionQuiz CreateQuiz() => new(new List<EmotionQuestion>
    {
        new("Histoire 1", Emotion.Joie, new[] { Emotion.Joie, Emotion.Peur }),
        new("Histoire 2", Emotion.Peur, new[] { Emotion.Calme, Emotion.Peur }),
    });

    [Fact]
    public void Answer_Wrong_DoesNotAdvanceAndGivesNoPoint()
    {
        EmotionQuiz quiz = CreateQuiz();

        bool ok = quiz.Answer(Emotion.Peur);

        Assert.False(ok);
        Assert.False(quiz.CurrentAnswered);
        Assert.Equal(0, quiz.GoodAnswers);
        Assert.Equal(1, quiz.QuestionNumber);
    }

    [Fact]
    public void Answer_Right_ThenNext_GoesToNextQuestion()
    {
        EmotionQuiz quiz = CreateQuiz();

        Assert.True(quiz.Answer(Emotion.Joie));
        quiz.Next();

        Assert.Equal(2, quiz.QuestionNumber);
        Assert.Equal(1, quiz.GoodAnswers);
    }

    [Fact]
    public void Next_WithoutGoodAnswer_StaysOnSameQuestion()
    {
        EmotionQuiz quiz = CreateQuiz();

        quiz.Next();

        Assert.Equal(1, quiz.QuestionNumber);
    }

    [Fact]
    public void AllQuestionsAnswered_QuizIsFinished()
    {
        EmotionQuiz quiz = CreateQuiz();

        quiz.Answer(Emotion.Joie);
        quiz.Next();
        quiz.Answer(Emotion.Peur);
        quiz.Next();

        Assert.True(quiz.IsFinished);
    }

    [Fact]
    public void Constructor_WithNoQuestion_Throws()
    {
        Assert.Throws<ArgumentException>(() => new EmotionQuiz(new List<EmotionQuestion>()));
    }
}
