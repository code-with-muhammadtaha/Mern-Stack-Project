import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Switch, TextField,
} from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api, { errMsg } from "../lib/api";
import { useFeed } from "../hooks/useData";
import { useToast } from "../context/ToastContext";
import { Cover, Price } from "../components/PostCard";
import { Empty, ErrorNote, PageHead, PageLoader } from "../components/Bits";

const blank = {
  title: "", price: "", category: "", brand: "", stock: "", discount: "",
  description: "", images: "", tags: "", isAvailable: true,
};

const toForm = (p) => ({
  title: p.title, price: p.price, category: p.category, brand: p.brand || "",
  stock: p.stock ?? "", discount: p.discount ?? "", description: p.description,
  images: (p.images || []).map((i) => i.url).join("\n"),
  tags: (p.tags || []).join(", "), isAvailable: p.isAvailable,
});

const toBody = (f) => ({
  title: f.title.trim(),
  price: Number(f.price),
  category: f.category.trim(),
  brand: f.brand.trim(),
  stock: Number(f.stock) || 0,
  discount: Number(f.discount) || 0,
  description: f.description.trim(),
  isAvailable: f.isAvailable,
  images: f.images.split("\n").map((s) => s.trim()).filter(Boolean).map((url) => ({ url })),
  tags: f.tags.split(",").map((s) => s.trim()).filter(Boolean),
});

function ProductDialog({ open, product, onClose }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [f, setF] = useState(blank);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setF(product ? toForm(product) : blank);
      setError("");
    }
  }, [open, product]);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const save = useMutation({
    mutationFn: async () => {
      const body = toBody(f);
      if (product) return api.put(`/product/updateProduct/${product._id}`, body);
      return api.post("/product/addPorduct", body);
    },
    onSuccess: () => {
      toast.success(product ? "Product updated" : "Product added");
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
      onClose();
    },
    onError: (e) => setError(errMsg(e)),
  });

  const submit = (e) => {
    e.preventDefault();
    setError("");
    if (!(Number(f.price) > 0)) return setError("Enter a valid price");
    save.mutate();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={submit}>
        <DialogTitle sx={{ fontFamily: '"Newsreader Variable", serif', fontSize: 24 }}>
          {product ? "Edit product" : "New product"}
        </DialogTitle>
        <DialogContent>
          <div className="flex flex-col gap-4 pt-2">
            {error && <ErrorNote>{error}</ErrorNote>}
            <TextField label="Title" required value={f.title} onChange={set("title")} />
            <div className="grid grid-cols-2 gap-4">
              <TextField label="Price" type="number" required value={f.price} onChange={set("price")}
                slotProps={{ htmlInput: { min: 0 } }} />
              <TextField label="Discount %" type="number" value={f.discount} onChange={set("discount")}
                slotProps={{ htmlInput: { min: 0, max: 100 } }} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <TextField label="Category" required value={f.category} onChange={set("category")} />
              <TextField label="Brand" value={f.brand} onChange={set("brand")} />
            </div>
            <TextField label="Description" required multiline minRows={3} value={f.description} onChange={set("description")} />
            <TextField label="Image URLs" multiline minRows={2} value={f.images} onChange={set("images")}
              helperText="One link per line" />
            <div className="grid grid-cols-2 gap-4">
              <TextField label="Stock" type="number" value={f.stock} onChange={set("stock")}
                slotProps={{ htmlInput: { min: 0 } }} />
              <TextField label="Tags" value={f.tags} onChange={set("tags")} helperText="Comma separated" />
            </div>
            <FormControlLabel
              control={<Switch checked={f.isAvailable} onChange={(e) => setF((s) => ({ ...s, isAvailable: e.target.checked }))} color="secondary" />}
              label="Available for sale"
            />
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default function Admin() {
  const { data, isLoading, error } = useFeed();
  const qc = useQueryClient();
  const toast = useToast();
  const [dialog, setDialog] = useState({ open: false, product: null });
  const [toDelete, setToDelete] = useState(null);

  const remove = useMutation({
    mutationFn: async (id) => api.delete(`/product/deletedProduct/${id}`),
    onSuccess: () => {
      toast.success("Product deleted");
      setToDelete(null);
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });

  return (
    <>
      <PageHead
        title="Manage"
        sub="Add, edit and remove products."
        action={<Button variant="contained" onClick={() => setDialog({ open: true, product: null })}>New product</Button>}
      />

      {isLoading && <PageLoader />}
      {error && <ErrorNote>{errMsg(error)}</ErrorNote>}
      {data?.length === 0 && <Empty title="No products yet">Add your first one to get started.</Empty>}

      {data?.length > 0 && (
        <ul className="m-0 list-none divide-y divide-line border-y border-line p-0">
          {data.map((p) => (
            <li key={p._id} className="flex items-center gap-4 py-4">
              <Cover product={p} className="h-16 w-20 shrink-0" />
              <div className="min-w-0 flex-1">
                <Link to={`/post/${p._id}`} className="block truncate font-serif text-lg text-ink no-underline hover:underline">
                  {p.title}
                </Link>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-4 text-[12px] text-muted">
                  <span className="uppercase tracking-wider">{p.category}</span>
                  <Price product={p} />
                  <span>Stock {p.stock}</span>
                  {!p.isAvailable && <span>Hidden / sold out</span>}
                </div>
              </div>
              <Button size="small" onClick={() => setDialog({ open: true, product: p })}>Edit</Button>
              <Button size="small" color="error" onClick={() => setToDelete(p)}>Delete</Button>
            </li>
          ))}
        </ul>
      )}

      <ProductDialog open={dialog.open} product={dialog.product} onClose={() => setDialog({ open: false, product: null })} />

      <Dialog open={!!toDelete} onClose={() => setToDelete(null)}>
        <DialogTitle sx={{ fontFamily: '"Newsreader Variable", serif' }}>Delete product?</DialogTitle>
        <DialogContent>
          <p className="m-0 text-sm text-muted">“{toDelete?.title}” will be removed permanently.</p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setToDelete(null)}>Cancel</Button>
          <Button color="error" variant="contained" disabled={remove.isPending} onClick={() => remove.mutate(toDelete._id)}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
