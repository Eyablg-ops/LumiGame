namespace Lumi.Core.Logic;

public enum BreathPhase
{
    Inspire,
    Retiens,
    Expire
}

/// <summary>
/// Gère le rythme de respiration du « coin calme » :
/// inspirer, retenir, expirer, puis recommencer.
/// </summary>
public class BreathingCycle
{
    private float _timeInCycle;

    public BreathingCycle(float inhaleSeconds = 4f, float holdSeconds = 2f, float exhaleSeconds = 4f)
    {
        if (inhaleSeconds <= 0 || holdSeconds < 0 || exhaleSeconds <= 0)
        {
            throw new ArgumentException("Les durées doivent être positives.");
        }
        InhaleSeconds = inhaleSeconds;
        HoldSeconds = holdSeconds;
        ExhaleSeconds = exhaleSeconds;
    }

    public float InhaleSeconds { get; }
    public float HoldSeconds { get; }
    public float ExhaleSeconds { get; }
    public int CompletedCycles { get; private set; }

    public float CycleDuration => InhaleSeconds + HoldSeconds + ExhaleSeconds;

    /// <summary>À appeler à chaque image avec le temps écoulé (deltaTime).</summary>
    public void Update(float deltaSeconds)
    {
        _timeInCycle += deltaSeconds;
        while (_timeInCycle >= CycleDuration)
        {
            _timeInCycle -= CycleDuration;
            CompletedCycles++;
        }
    }

    public BreathPhase Phase =>
        _timeInCycle < InhaleSeconds ? BreathPhase.Inspire
        : _timeInCycle < InhaleSeconds + HoldSeconds ? BreathPhase.Retiens
        : BreathPhase.Expire;

    /// <summary>Taille de la bulle entre 0 (petite) et 1 (grande).</summary>
    public float Progress => Phase switch
    {
        BreathPhase.Inspire => _timeInCycle / InhaleSeconds,
        BreathPhase.Retiens => 1f,
        _ => 1f - (_timeInCycle - InhaleSeconds - HoldSeconds) / ExhaleSeconds
    };
}
