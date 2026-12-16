"""Convert the same 12x12 patch classifier for optional browser inference."""
from pathlib import Path
import json
import numpy as np
from onnx import TensorProto, checker, helper, numpy_helper, save

assets = Path(__file__).resolve().parents[1] / "public"
source = (assets / "aimodel.js").read_text()
layers = json.loads(source.split("CoachModel=")[1].strip().rstrip(";"))["layers"]
weights = [numpy_helper.from_array(np.asarray(value, dtype="float32"), name)
           for i, layer in enumerate(layers)
           for name, value in zip(("W"+str(i), "b"+str(i)), layer)]
nodes = [
    helper.make_node("Gemm", ["patch", "W0", "b0"], ["hidden"], transB=1),
    helper.make_node("Relu", ["hidden"], ["positive"]),
    helper.make_node("Gemm", ["positive", "W1", "b1"], ["logits"], transB=1),
    helper.make_node("Softmax", ["logits"], ["scores"], axis=1),
]
graph = helper.make_graph(nodes, "DoodleCoach",
    [helper.make_tensor_value_info("patch", TensorProto.FLOAT, ["n", 144])],
    [helper.make_tensor_value_info("scores", TensorProto.FLOAT, ["n", len(layers[-1][1])])], weights)
model = helper.make_model(graph, opset_imports=[helper.make_opsetid("", 17)], ir_version=9)
checker.check_model(model)
save(model, assets / "vision" / "coach.onnx")
