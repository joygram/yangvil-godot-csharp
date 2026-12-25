using Godot;
using System.Linq;
using YangVillage.Core;

// YangVil Unity 판 Boot.cs 이식. 시작 씬(boot.tscn)의 루트.
// 테이블 점검 후 config.start_screen 으로 넘어감.
namespace YangVillage.Ui
{
    public partial class Boot : Control
    {
        [Signal] public delegate void GdxScreenEventHandler(string id);

        public override void _Ready()
        {
            App.Root = this;
            var errors = TableCheck.Run(App.Tables);
            foreach (var error in errors) GD.PushError(error);
            if (errors.Count > 0) return;
            if (App.Reviewing)
            {
                App.Capturing = true;
                Review();
                return;
            }
            App.Go(App.Db.Config("start_screen"));
        }

        async void Review()
        {
            App.StageId = App.Db.Cell("stage", App.Game.Stages[0], "stage_id");
            foreach (var id in App.ScreenIds)
            {
                App.Go(id);
                for (var frame = 0; frame < 30; ++frame)
                    await ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);
                await ToSignal(RenderingServer.Singleton, RenderingServerInstance.SignalName.FramePostDraw);
                EmitSignal(SignalName.GdxScreen, id);
                if (id == "village")
                {
                    var menus = Json.ParseString(FileAccess.GetFileAsString("res://gdx.design.json"))
                        .AsGodotDictionary()["preview"].AsGodotDictionary()["menus"].AsGodotDictionary();
                    foreach (var entry in menus)
                    {
                        var button = FindChildren("*", "Button", true, false).OfType<Button>()
                            .Single(b => b.GetMeta("gdx_id", "").AsString() == entry.Value.AsString());
                        button.EmitSignal(BaseButton.SignalName.Pressed);
                        for (var i = 0; i < 12; i++) await ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);
                        await ToSignal(RenderingServer.Singleton, RenderingServerInstance.SignalName.FramePostDraw);
                        EmitSignal(SignalName.GdxScreen, entry.Key.AsString());
                    }
                }
            }
            GetTree().Quit();
        }
    }
}
