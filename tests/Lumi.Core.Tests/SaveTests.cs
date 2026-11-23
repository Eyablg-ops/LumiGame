using Lumi.Core.Data;
using Lumi.Core.Models;
using Lumi.Core.Services;
using Xunit;

namespace Lumi.Core.Tests;

public class SaveTests
{
    // Un fichier temporaire unique pour chaque test.
    private static string TempFile() =>
        Path.Combine(Path.GetTempPath(), $"lumi-test-{Guid.NewGuid()}.json");

    [Fact]
    public void AddStar_IncrementsCount()
    {
        var data = new SaveData();

        data.AddStar("matin");
        data.AddStar("matin");
        data.AddStar("calme");

        Assert.Equal(2, data.GetStars("matin"));
        Assert.Equal(3, data.GetTotalStars());
    }

    [Fact]
    public void SaveThenLoad_KeepsTheData()
    {
        string path = TempFile();
        var service = new SaveService(path);
        var data = new SaveData();
        data.Settings.SoundEnabled = false;
        data.AddStar("soir");

        service.Save(data);
        SaveData loaded = service.Load();

        Assert.False(loaded.Settings.SoundEnabled);
        Assert.Equal(1, loaded.GetStars("soir"));
        File.Delete(path);
    }

    [Fact]
    public void Load_MissingFile_ReturnsEmptyData()
    {
        var service = new SaveService(TempFile());

        SaveData loaded = service.Load();

        Assert.Equal(0, loaded.GetTotalStars());
        Assert.True(loaded.Settings.SoundEnabled);
    }

    [Fact]
    public void Load_CorruptedFile_ReturnsEmptyData()
    {
        string path = TempFile();
        File.WriteAllText(path, "{ ceci n'est pas du JSON");

        SaveData loaded = new SaveService(path).Load();

        Assert.Equal(0, loaded.GetTotalStars());
        File.Delete(path);
    }

    [Fact]
    public void Catalog_RoutinesHaveOrders1ToN()
    {
        foreach (Routine routine in new[] { Catalog.MorningRoutine, Catalog.EveningRoutine })
        {
            var orders = routine.Steps.Select(s => s.Order).OrderBy(o => o);
            Assert.Equal(Enumerable.Range(1, routine.Steps.Count), orders);
        }
    }
}
