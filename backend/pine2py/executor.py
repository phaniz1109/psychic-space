from __future__ import annotations

from dataclasses import dataclass, asdict
from typing import Any, Dict, List, Optional
import builtins as _builtins

import numpy as np
import pandas as pd

@dataclass
class Order:
    id: str
    direction: str  # 'long' or 'short'
    qty: float
    price: Optional[float] = None
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert Order to dictionary for JSON serialization"""
        return asdict(self)


class Strategy:
    def __init__(self, df: pd.DataFrame):
        self.df = df
        self.orders: List[Order] = []
        self.positions: Dict[str, float] = {}
        self.indicators: Dict[str, List[float]] = {}  # Track plotted indicators
        self._plot_counter = 0  # Auto-generate names for unnamed plots
    
    def plot(self, series, label=None, color=None, linewidth=None):
        """Plot method that captures indicator values for frontend visualization"""
        from .plotting import plot
        # Store indicator values
        import pandas as pd
        import numpy as np
        
        # Convert series to list of floats for JSON serialization
        # Handle NaN values by converting to None (JSON null)
        if isinstance(series, pd.Series):
            values = series.tolist()
        elif isinstance(series, np.ndarray):
            values = series.tolist()
        elif isinstance(series, (list, tuple)):
            values = list(series)
        else:
            values = [float(x) for x in series] if hasattr(series, '__iter__') else [float(series)]
        
        # Convert NaN/None to None for JSON serialization
        values = [None if (isinstance(v, float) and (np.isnan(v) or np.isinf(v))) else v for v in values]
        
        # Use label or generate auto-name
        indicator_name = label if label else f"indicator_{self._plot_counter}"
        self._plot_counter += 1
        self.indicators[indicator_name] = values
        
        # Call the actual plot function
        return plot(series, label=label, color=color, linewidth=linewidth)

    def entry(self, id: str, direction: str, qty: float, price: Optional[float] = None):
        self.orders.append(Order(id=id, direction=direction, qty=float(qty), price=price))
        self.positions[id] = self.positions.get(id, 0.0) + (qty if direction == 'long' else -qty)

    def exit(self, id: str, from_entry: Optional[str] = None, qty: Optional[float] = None, price: Optional[float] = None):
        # Simplified: reduce position to zero if qty is None
        key = from_entry or id
        pos = self.positions.get(key, 0.0)
        if pos == 0:
            return
        if qty is None:
            qty = abs(pos)
        direction = 'short' if pos > 0 else 'long'
        self.orders.append(Order(id=id, direction=direction, qty=float(qty), price=price))
        new_pos = pos - (qty if pos > 0 else -qty)
        self.positions[key] = new_pos

    def close(self, id: str):
        pos = self.positions.get(id, 0.0)
        if pos == 0:
            return
        direction = 'short' if pos > 0 else 'long'
        self.orders.append(Order(id=id, direction=direction, qty=abs(pos)))
        self.positions[id] = 0.0

    def position_size(self) -> float:
        total = 0.0
        for _, size in self.positions.items():
            total += size
        return float(total)


def execute_translated_code(code_str: str, df: pd.DataFrame) -> Dict[str, Any]:
    # Prepare a sandboxed execution environment
    # Restricted importer that allows only a small whitelist
    _orig_import = _builtins.__import__

    def _safe_import(name, globals=None, locals=None, fromlist=(), level=0):  # type: ignore
        allowed_roots = {
            'numpy', 'pandas', 'talib', 'pine2py'
        }
        root = name.split('.')[0]
        if root not in allowed_roots:
            raise ImportError("__import__ not found")
        return _orig_import(name, globals, locals, fromlist, level)

    safe_builtins: Dict[str, Any] = {
        'len': len,
        'range': range,
        'enumerate': enumerate,
        'min': min,
        'max': max,
        'float': float,
        'int': int,
        'bool': bool,
        'str': str,
        'print': print,
        '__import__': _safe_import,
        '__build_class__': _builtins.__build_class__,
        'object': object,
        'type': type,
        'isinstance': isinstance,
        'super': _builtins.super,
        'property': _builtins.property,
        'staticmethod': _builtins.staticmethod,
        'classmethod': _builtins.classmethod,
    }
    exec_globals: Dict[str, Any] = {'__builtins__': safe_builtins, '__name__': 'pine2py_exec'}
    exec_locals: Dict[str, Any] = {}
    # Provide Strategy and dependencies
    try:
        import talib
    except ImportError:
        talib = None

    from .plotting import plot
    
    # Create color object for Pine Script color constants
    class Color:
        """Pine Script color constants"""
        def __init__(self, value: str):
            self.value = value
        
        def __getattr__(self, name: str):
            # Map common color names to matplotlib colors
            color_map = {
                'blue': '#1E88E5',
                'red': '#D32F2F',
                'green': '#388E3C',
                'yellow': '#FBC02D',
                'orange': '#F57C00',
                'purple': '#7B1FA2',
                'black': '#000000',
                'white': '#FFFFFF',
                'gray': '#757575',
                'grey': '#757575',
            }
            if name.lower() in color_map:
                return Color(color_map[name.lower()])
            raise AttributeError(f"Color '{name}' not found")
    
    color = Color('#1E88E5')  # Default blue

    exec_globals.update({
        'np': np,
        'pd': pd,
        'talib': talib,
        'Strategy': Strategy,
        'plot': plot,  # Keep plot for backward compatibility
        'color': color,
    })

    # Execute code to define the TranslatedStrategy class
    exec(code_str, exec_globals, exec_locals)
    print("----------------exec_locals---------------------")
    print(exec_locals)
    print("----------------exec_globals---------------------")
    print(exec_globals)
    print("-------------------------------------")  
    StrategyClass = exec_locals.get('TranslatedStrategy') or exec_globals.get('TranslatedStrategy')
    if StrategyClass is None:
        raise RuntimeError('Translated code did not define TranslatedStrategy')
    instance = StrategyClass(df)

    result = instance.run()
    result['indicators']= instance.indicators
    # length = 3
    # sma_test_value = pd.Series(talib.SMA((df['close']).values, timeperiod=int(length)), index=df.index)
    # instance.plot(sma_test_value, label="SMA", color=color.value, linewidth=2)
    # return {
    #     'orders': instance.orders,
    #     'positions': instance.positions,
    #     'indicators': instance.indicators,
    # }
  
    return result



