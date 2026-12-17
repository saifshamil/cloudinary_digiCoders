import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:3000/api/user/'

const Home = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [image, setImage] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [editingId, setEditingId] = useState(null)
  const imageInputRef = useRef(null)

  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get(API_URL)
      setUsers(response.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.msg || 'Unable to load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!editingId && !image) {
      setError('Please select an image')
      return
    }

    const formData = new FormData()
    formData.append('name', form.name)
    formData.append('email', form.email)
    formData.append('phone', form.phone)
    if (image) {
      formData.append('image', image)
    }

    setSubmitting(true)
    try {
      if (editingId) {
        await axios.put(`${API_URL}${editingId}`, formData)
        setSuccess('User updated successfully')
      } else {
        await axios.post(`${API_URL}create`, formData)
        setSuccess('User added successfully')
      }
      setForm({ name: '', email: '', phone: '' })
      setImage(null)
      setEditingId(null)
      if (imageInputRef.current) {
        imageInputRef.current.value = ''
      }
      await fetchUsers()
    } catch (err) {
      setError(err.response?.data?.msg || 'Unable to save user')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (user) => {
    setEditingId(user._id)
    setForm({ name: user.name || '', email: user.email || '', phone: user.phone || '' })
    setImage(null)
    setError('')
    setSuccess('')
    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm({ name: '', email: '', phone: '' })
    setImage(null)
    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
  }

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.name || 'this user'}?`)) {
      return
    }

    setError('')
    setSuccess('')
    try {
      await axios.delete(`${API_URL}${user._id}`)
      setSuccess('User deleted successfully')
      await fetchUsers()
    } catch (err) {
      setError(err.response?.data?.msg || 'Unable to delete user')
    }
  }

  return (
    <main className="page">
      <h1>{editingId ? 'Edit User' : 'Users'}</h1>


      {!loading && !error && (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Serial Number</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Image</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty">No users found</td>
                </tr>
              ) : (
                users.map((user, index) => (
                  <tr key={user._id}>
                    <td>{index + 1}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>
                      {user.image ? (
                        <img className="user-image w-12.5" src={user.image} alt={user.name || 'User'} />
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="actions">
                      <button
                        type="button"
                        className="action-button edit-button"
                        onClick={() => handleEdit(user)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="action-button delete-button"
                        onClick={() => handleDelete(user)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

             {success && <p className="success">{success}</p>}
      {loading && <p>Loading users...</p>}
      {error && <p className="error">{error}</p>}

          
      <form className="user-form" onSubmit={handleSubmit}>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Name"
          required
        />
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Email"
          required
        />
        <input
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Phone"
          required
        />
        <input
          ref={imageInputRef}
          name="image"
          type="file"
          accept="image/*"
          onChange={(event) => setImage(event.target.files?.[0] || null)}
          required={!editingId}
        />
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : editingId ? 'Update User' : 'Add User'}
        </button>
        {editingId && (
          <button type="button" className="cancel-button" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </form>
        </div>
      )}
    </main>
  )
}

export default Home
