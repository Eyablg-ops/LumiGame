using Lumi.Core.Models;

namespace Lumi.Core.Data;

/// <summary>
/// Le contenu du jeu (routines et histoires).
/// À faire relire par un(e) éducateur(trice) ou orthophoniste.
/// </summary>
public static class Catalog
{
    public static Routine MorningRoutine { get; } = new(
        "matin",
        "Ma routine du matin",
        new List<RoutineStep>
        {
            new("reveil", "Me réveiller", "reveil.png", 1),
            new("toilettes", "Aller aux toilettes", "toilettes.png", 2),
            new("habits", "M'habiller", "habits.png", 3),
            new("dejeuner", "Petit-déjeuner", "dejeuner.png", 4),
            new("dents", "Brosser mes dents", "dents.png", 5),
        });

    public static Routine EveningRoutine { get; } = new(
        "soir",
        "Ma routine du soir",
        new List<RoutineStep>
        {
            new("bain", "Prendre le bain", "bain.png", 1),
            new("pyjama", "Mettre le pyjama", "pyjama.png", 2),
            new("dents-soir", "Brosser mes dents", "dents.png", 3),
            new("histoire", "Lire une histoire", "histoire.png", 4),
            new("dormir", "Dormir", "dormir.png", 5),
        });

    public static IReadOnlyList<EmotionQuestion> EmotionQuestions { get; } = new List<EmotionQuestion>
    {
        new("Lina reçoit un cadeau pour son anniversaire.",
            Emotion.Joie, new[] { Emotion.Joie, Emotion.Tristesse, Emotion.Peur }),
        new("Le ballon de Sami s'est envolé très loin.",
            Emotion.Tristesse, new[] { Emotion.Calme, Emotion.Tristesse, Emotion.Joie }),
        new("Un gros chien aboie très fort près de Noé.",
            Emotion.Peur, new[] { Emotion.Joie, Emotion.Calme, Emotion.Peur }),
        new("Quelqu'un a cassé la tour de cubes de Lina.",
            Emotion.Colere, new[] { Emotion.Colere, Emotion.Calme, Emotion.Joie }),
        new("Sami est allongé dans l'herbe et regarde les nuages.",
            Emotion.Calme, new[] { Emotion.Peur, Emotion.Colere, Emotion.Calme }),
        new("Noé fait un câlin à son chat.",
            Emotion.Joie, new[] { Emotion.Tristesse, Emotion.Joie, Emotion.Colere }),
    };
}
