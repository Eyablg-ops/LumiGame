namespace Lumi.Core.Models;

/// <summary>
/// Les cinq émotions de base travaillées dans le jeu.
/// </summary>
public enum Emotion
{
    Joie,
    Tristesse,
    Colere,
    Peur,
    Calme
}

/// <summary>
/// Méthodes d'extension : elles « ajoutent » des méthodes au type Emotion.
/// </summary>
public static class EmotionExtensions
{
    /// <summary>Renvoie le nom de l'émotion à afficher (avec les accents).</summary>
    public static string ToLabel(this Emotion emotion) => emotion switch
    {
        Emotion.Joie => "Joie",
        Emotion.Tristesse => "Tristesse",
        Emotion.Colere => "Colère",
        Emotion.Peur => "Peur",
        Emotion.Calme => "Calme",
        _ => emotion.ToString()
    };
}
