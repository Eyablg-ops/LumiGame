namespace Lumi.Core.Models;

/// <summary>
/// Une petite histoire, la bonne émotion et les choix proposés à l'enfant.
/// </summary>
public record EmotionQuestion(string Situation, Emotion Answer, IReadOnlyList<Emotion> Choices);
