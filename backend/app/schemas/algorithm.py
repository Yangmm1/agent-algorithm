from pydantic import BaseModel, Field


class AlgorithmMeta(BaseModel):
    id: str
    name: str
    category: str
    chapter: str
    difficulty: int = 1
    time_complexity: str
    space_complexity: str
    stable: bool | None = None
    visualizer: str = "array"
    tags: list[str] = Field(default_factory=list)
    prerequisites: list[str] = Field(default_factory=list)
    default_input: dict = Field(default_factory=dict)
    code_python: str
    code_line_map: dict[str, int] = Field(default_factory=dict)
