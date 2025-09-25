import axios from "axios";
import React, { useEffect, useState } from "react";
import { Table } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import { API_GETALLPOST } from "../apis";

interface Post {
  id?: number;
  title: string;
  image: string;
  date: string;
  status: boolean;
  content: string;
}

export default function ListPost() {
  const [show, setShow] = useState<boolean>(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [post, setPost] = useState<Post>({
    title: "",
    image: "",
    date:
      new Date().getDate().toString() +
      "/" +
      (new Date().getMonth() + 1).toString() +
      "/" +
      new Date().getFullYear().toString(),
    status: false,
    content: "",
  });

  const [isEdit, setIsEdit] = useState(false);
  const [editPostId, setEditPostId] = useState<number | null>(null);

  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [searchResult, setSearchResult] = useState<Post[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [showModalBlock, setShowModalBlock] = useState(false);
  const [blockPostId, setBlockPostId] = useState<number | null>(null);
  const handleBlockClose = () => setShowModalBlock(false);
  const handleBlockShow = (id?: number) => {
    if (id) setBlockPostId(id);
    setShowModalBlock(true);

  }


  const handleBlockPost = async () => {
    if (blockPostId == null) return;
    try {
      await axios.patch(`${API_GETALLPOST}/${blockPostId}`, {
        status: false,
      });
      setPosts(
        posts.map((item) =>
          item.id === blockPostId ? { ...item, status: false } : item
        )
      );
      setShowModalBlock(false);
      setBlockPostId(null);
    } catch (error) {
      console.log("err", error);
    }
  };

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const getAllPost = async () => {
    try {
      const response = await axios.get(API_GETALLPOST);
      console.log("post", response);
      setPosts([...response.data]);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getAllPost();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPost({
      ...post,
      [name]: value,
    });
  };

  const handleSave = async () => {
    try {
      console.log("post", post);
      await axios.post(API_GETALLPOST, post);
      setShow(false);
      getAllPost();
    } catch (error) {
      console.log("err", error);

    }
  }

  const deletePost = async (id: number) => {
    let confirmDelete = confirm("Bạn có chắc chắn muốn xóa ko");
    if (confirmDelete) {
      await axios.delete(`${API_GETALLPOST}/${id}`);
      setPosts(
        posts.filter((item, index) => {
          return item.id != id;
        })
      );
    }
  };

  const handleEdit = (item: Post) => {
    setPost(item);
    setEditPostId(item.id || null);
    setIsEdit(true);
    setShow(true);
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`${API_GETALLPOST}/${editPostId}`, post);
      setShow(false);
      setIsEdit(false);
      setEditPostId(null);
      getAllPost();
    } catch (error) {
      console.log("err", error);
    }
  };

  const handleSearch = async (keyword: string) => {
    if (!keyword.trim()) {
      getAllPost(); // load lại toàn bộ
      setIsSearching(false);
      return;
    }

    try {
      const res = await axios.get(`${API_GETALLPOST}?title_like=${keyword}`);
      setSearchResult(res.data);
      setIsSearching(true);
    } catch (error) {
      console.log("Lỗi tìm kiếm:", error);
    }
  };

  useEffect(() => {
    handleSearch(searchKeyword);
  }, [searchKeyword])


  return (
    <div>
      <h1>Danh sách các bài viết</h1>
      <input type="text" placeholder="Nhập từ khóa tìm kiếm" value={searchKeyword} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchKeyword(e.target.value)} />
      <select name="" id="">
        <option>Lọc bài viết</option>
        <option>Đã xuất bản</option>
        <option>Chưa xuất bản</option>
      </select>
      <Button variant="primary" onClick={handleShow}>
        Thêm bài viết
      </Button>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>{isEdit ? "Cập nhật bài viết" : "Thêm bài viết mới"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3" controlId="exampleForm.ControlInput1">
              <Form.Label>Tên bài viết</Form.Label>
              <Form.Control
                type="text"
                placeholder=""
                autoFocus
                onChange={handleChange}
                name="title"
                value={post.title}
              />
              <Form.Label>Hình ảnh bài viết</Form.Label>
              <Form.Control
                type="text"
                placeholder=""
                autoFocus
                onChange={handleChange}
                name="image"
                value={post.image}
              />
            </Form.Group>
            <Form.Group
              className="mb-3"
              controlId="exampleForm.ControlTextarea1"
            >
              <Form.Label>Nội dung bài viết</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                onChange={handleChange}
                name="content"
                value={post.content}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          {isEdit ? (
            <Button variant="primary" onClick={handleUpdate}>
              Cập nhật
            </Button>
          ) : (
            <Button variant="primary" onClick={handleSave}>
              Thêm mới
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>STT</th>
            <th>TIÊU ĐỀ</th>
            <th>HÌNH ẢNH</th>
            <th>NGÀY VIẾT</th>
            <th>TRẠNG THÁI</th>
            <th>NỘI DUNG</th>
            <th>CHỨC NĂNG</th>
          </tr>
        </thead>
        <tbody>
          {(isSearching ? searchResult : posts).length > 0 ? (
            (isSearching ? searchResult : posts).map((item: Post, index: number) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td>{item.title}</td>
                <td>{item.image}</td>
                <td>{item.date}</td>
                <td>{item.status ? "Đã xuất bản" : "Chưa xuất bản"}</td>
                <td>{item.content}</td>
                <td>
                  <Button variant="secondary" onClick={() => handleBlockShow(item.id)}>
                    Chặn
                  </Button>
                  <Button variant="warning" onClick={() => handleEdit(item)}>
                    Sửa
                  </Button>
                  <Button variant="danger" onClick={() => deletePost(item.id!)}>
                    Xóa
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={7} style={{ textAlign: "center" }}>
                Không có kết quả tìm kiếm
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      <Modal show={showModalBlock} onHide={handleBlockClose}>
        <Modal.Header closeButton>
          <Modal.Title>Xác nhận</Modal.Title>
        </Modal.Header>
        <Modal.Body>Bạn có chắc muốn ngừng sản xuất bài viết</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleBlockClose}>
            Hủy
          </Button>
          <Button variant="primary" onClick={handleBlockPost}>
            Xác nhận
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}