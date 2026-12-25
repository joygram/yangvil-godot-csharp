extends SceneTree

const Probe := preload("res://.godot/gdx-1.3.0/gdx/ui/layout_probe.gd")
var config: Dictionary
var output: String
var seen := {}

func _initialize() -> void:
	start.call_deferred()

func start() -> void:
	config = JSON.parse_string(FileAccess.get_file_as_string("res://gdx.design.json"))
	var args := OS.get_cmdline_user_args()
	output = args[args.find("--shots")+1]
	var boot := (load("res://scenes/boot.tscn") as PackedScene).instantiate()
	boot.connect("GdxScreen", capture)
	root.add_child(boot)

func capture(id: String) -> void:
	if not config.screens.has(id) or seen.has(id) or not id.is_valid_filename():
		push_error("Unexpected preview " + id)
		return
	seen[id] = true
	if config.preview.menus.has(id):
		var sheets := root.find_children("*", "Control", true, false).filter(
			func(node): return node.is_visible_in_tree() and node.get_meta("gdx_id", "") == "village_sheet")
		if sheets.size() != 1:
			push_error("Expected one visible popup for " + id)
			return
	var snapshot := Probe._snapshot({}, self, config.locales.keys()[0], config.preview.touchMin)
	var file := FileAccess.open(output.path_join(id+".json"), FileAccess.WRITE)
	file.store_string(JSON.stringify(snapshot))
	file.close()
	if root.get_texture().get_image().save_png(output.path_join(id+".png")) != OK:
		push_error("Capture failed " + id)
