"""
Turn Instruction Service — Normalizes Valhalla and OSRM maneuvers into standardized turn instructions.
"""

from typing import Dict, Any, List


VALHALLA_MANEUVER_TYPES = {
    0: ("straight", "Continue straight"),
    1: ("straight", "Start trip"),
    2: ("straight", "Start trip"),
    3: ("destination", "Destination reached"),
    4: ("destination", "Destination reached"),
    5: ("straight", "Continue straight"),
    6: ("slight_right", "Slight right"),
    7: ("turn_right", "Turn right"),
    8: ("sharp_right", "Sharp right"),
    9: ("u_turn", "Make a U-turn"),
    10: ("sharp_left", "Sharp left"),
    11: ("turn_left", "Turn left"),
    12: ("slight_left", "Slight left"),
    13: ("straight", "Continue straight"),
    14: ("turn_right", "Keep right"),
    15: ("turn_left", "Keep left"),
    16: ("join", "Merge onto road"),
    17: ("roundabout", "Enter roundabout"),
    18: ("roundabout", "Exit roundabout"),
    19: ("straight", "Stay straight"),
    20: ("straight", "Start ferry"),
    21: ("destination", "Exit ferry"),
}


class TurnInstructionService:
    @staticmethod
    def normalize_valhalla_maneuver(maneuver: Dict[str, Any], street_names: List[str] = None) -> Dict[str, Any]:
        maneuver_type = maneuver.get("type", 0)
        instruction_text = maneuver.get("instruction")
        
        type_key, default_instruction = VALHALLA_MANEUVER_TYPES.get(maneuver_type, ("straight", "Continue straight"))
        
        street_name = maneuver.get("street_names", [])
        street_str = street_name[0] if street_name else ""

        if not instruction_text:
            if street_str:
                instruction_text = f"{default_instruction} onto {street_str}"
            else:
                instruction_text = default_instruction

        length_km = maneuver.get("length", 0.0)
        time_s = maneuver.get("time", 0.0)
        
        begin_shape_index = maneuver.get("begin_shape_index", 0)

        return {
            "maneuver": type_key,
            "instruction": instruction_text,
            "distance_m": round(length_km * 1000.0, 1),
            "duration_s": round(time_s, 1),
            "begin_shape_index": begin_shape_index
        }


turn_instruction_service = TurnInstructionService()
