from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class ParseRequest(BaseModel):
    expression: str = Field(..., example="a + b * 3", description="Arithmetic expression to parse")

class TokenizeRequest(BaseModel):
    expression: str = Field(..., example="a + b * 3", description="Arithmetic expression to tokenize")

class TokenModel(BaseModel):
    type: str
    value: str
    position: int
    line: int
    column: int

class ParserStepModel(BaseModel):
    step_number: int
    action: str
    rule: Optional[str] = None
    token: Optional[str] = None
    description: str
    stack: List[str]

class ParseTreeNodeModel(BaseModel):
    id: str
    label: str
    symbol: str
    is_terminal: bool
    is_epsilon: bool
    x: Optional[float] = 0.0
    y: Optional[float] = 0.0
    children: List['ParseTreeNodeModel'] = []

class ASTNodeModel(BaseModel):
    id: str
    label: str
    type: str
    value: Optional[str] = None
    left: Optional['ASTNodeModel'] = None
    right: Optional['ASTNodeModel'] = None

class ErrorDetail(BaseModel):
    message: str
    position: int
    token: str
    expected: str

class ParseResponse(BaseModel):
    status: str
    isValid: bool
    expression: str
    tokens: List[TokenModel]
    tree: Optional[Dict[str, Any]] = None
    ast: Optional[Dict[str, Any]] = None
    steps: List[ParserStepModel]
    total_steps: int
    error: Optional[ErrorDetail] = None

class TestCaseItem(BaseModel):
    id: int
    expression: str
    category: str
    expected: str
    actual: str
    status: str
    message: str

class TestSuiteResponse(BaseModel):
    total_tests: int
    passed_count: int
    failed_count: int
    percentage: float
    results: List[TestCaseItem]
