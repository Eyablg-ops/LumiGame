using Lumi.Core.Logic;
using Xunit;

namespace Lumi.Core.Tests;

public class BreathingCycleTests
{
    [Fact]
    public void AtStart_PhaseIsInspire()
    {
        var cycle = new BreathingCycle(4f, 2f, 4f);

        Assert.Equal(BreathPhase.Inspire, cycle.Phase);
    }

    [Theory]
    [InlineData(1f, BreathPhase.Inspire)]
    [InlineData(5f, BreathPhase.Retiens)]
    [InlineData(7f, BreathPhase.Expire)]
    public void Phase_DependsOnElapsedTime(float seconds, BreathPhase expected)
    {
        var cycle = new BreathingCycle(4f, 2f, 4f);

        cycle.Update(seconds);

        Assert.Equal(expected, cycle.Phase);
    }

    [Fact]
    public void Progress_IsHalfway_AfterHalfOfInhale()
    {
        var cycle = new BreathingCycle(4f, 2f, 4f);

        cycle.Update(2f);

        Assert.Equal(0.5, cycle.Progress, 3); // précision : 3 décimales
    }

    [Fact]
    public void FullCycle_IncrementsCompletedCycles()
    {
        var cycle = new BreathingCycle(4f, 2f, 4f);

        cycle.Update(10f);

        Assert.Equal(1, cycle.CompletedCycles);
        Assert.Equal(BreathPhase.Inspire, cycle.Phase);
    }

    [Fact]
    public void NegativeDuration_Throws()
    {
        Assert.Throws<ArgumentException>(() => new BreathingCycle(-1f, 2f, 4f));
    }
}
