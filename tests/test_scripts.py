"""Checks for the parts that run without a network, a voice or a render."""
import sys
from pathlib import Path

import pytest

SKILL = Path(__file__).resolve().parent.parent / "skills/papercut-explainer"
sys.path.insert(0, str(SKILL / "scripts"))

import new_project
import script_check
import voice
from common import read_json, when

TIMING = {"beats": [{"id": "p01", "start": 1.0, "end": 3.0, "words": [{"w": "giá", "t": 1.0}, {"w": "sắp", "t": 1.5}, {"w": "sụp", "t": 2.0}]}]}


def test_example_script_passes() -> None:
    assert script_check.main(SKILL / "examples/ai-nhuong-bo-truoc/kich-ban.txt") == 0


def test_digits_and_blanks_fail() -> None:
    levels = [level for level, _ in script_check.findings("Giá là 108 triệu.\nChênh [A] triệu.")]
    assert levels == ["FAIL", "FAIL"]


def test_when_finds_phrase() -> None:
    assert when(TIMING, ["p01"]) == 1.0
    assert when(TIMING, ["p01", "Sắp sụp"]) == 1.5


def test_when_rejects_missing_phrase() -> None:
    with pytest.raises(SystemExit):
        when(TIMING, ["p01", "tăng"])


def test_align_interpolates_numbers_heard_as_digits() -> None:
    words = voice.align("giảm bảy mươi mốt phần trăm", [("giảm", 0.0), ("71", 1.0), ("phần", 4.0), ("trăm", 5.0)], 6.0)
    assert [w["w"] for w in words] == ["giảm", "bảy", "mươi", "mốt", "phần", "trăm"]
    assert [w["t"] for w in words] == [0.0, 1.0, 2.0, 3.0, 4.0, 5.0]


def test_new_project_has_no_voice_and_refuses_tts(tmp_path: Path) -> None:
    root = tmp_path / "video"
    new_project.main(root, "Kênh Thử")
    (root / "script.txt").write_text("Giá sắp sụp?\nChưa chắc.", encoding="utf-8")
    voice.split(root, None)
    assert read_json(root / "project.json")["voice"]["voice_id"] == ""
    assert [b["gap"] for b in read_json(root / "beats.json")] == [voice.QUESTION_GAP, voice.LAST_GAP]
    with pytest.raises(SystemExit, match="voice_id"):
        voice.tts(root, [])


def test_new_project_keeps_existing_folder(tmp_path: Path) -> None:
    (tmp_path / "file").touch()
    with pytest.raises(SystemExit):
        new_project.main(tmp_path, "x")
